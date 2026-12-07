"""Verify deployment-window boundaries, frozen push time, manual overrides and CLI results."""

import contextlib
from datetime import datetime, timezone
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("deployment_window", Path(__file__).with_name("deployment-window.py"))
window = importlib.util.module_from_spec(spec)
spec.loader.exec_module(window)


def instant(value):
    """Keep all test clocks timezone-aware so runner timezone cannot affect assertions."""
    return datetime.fromisoformat(value)


def push_event(when):
    """Represent the push-time field captured in the original GitHub event."""
    return {"ref": "refs/heads/master", "deleted": False,
            "repository": {"pushed_at": int(instant(when).timestamp())}}


class DeploymentWindowTest(unittest.TestCase):
    """Lock down when an automatic deployment may begin without contacting a server."""

    def test_evening_boundaries_in_shanghai(self):
        for stamp, allowed in [
            ("2026-12-07T19:59:59+08:00", False),
            ("2026-12-07T20:00:00+08:00", True),
            ("2026-12-07T23:59:59+08:00", True),
            ("2026-12-08T00:00:00+08:00", False),
            ("2026-12-08T08:00:00+08:00", False),
        ]:
            with self.subTest(stamp=stamp):
                self.assertEqual(window.decide("push", push_event(stamp), instant(stamp))[0], allowed)

    def test_utc_clock_is_converted_to_shanghai(self):
        event = push_event("2026-12-07T20:00:00+08:00")
        self.assertTrue(window.decide("push", event, instant("2026-12-07T12:00:00+00:00"))[0])
        self.assertFalse(window.decide("push", event, instant("2026-12-07T16:00:00+00:00"))[0])

    def test_daytime_push_is_not_deferred_until_evening(self):
        event = push_event("2026-12-07T15:00:00+08:00")
        event["head_commit"] = {"timestamp": "2026-12-07T21:00:00+08:00"}
        self.assertFalse(window.decide("push", event, instant("2026-12-07T21:00:00+08:00"))[0])

    def test_commit_time_does_not_override_push_time(self):
        event = push_event("2026-12-07T20:00:00+08:00")
        event["head_commit"] = {"timestamp": "2026-12-07T09:00:00+08:00"}
        self.assertTrue(window.decide("push", event, instant("2026-12-07T21:00:00+08:00"))[0])

    def test_midnight_and_next_evening_reject_an_old_push(self):
        event = push_event("2026-12-07T23:59:00+08:00")
        for now in ["2026-12-08T00:01:00+08:00", "2026-12-08T20:01:00+08:00"]:
            with self.subTest(now=now):
                self.assertFalse(window.decide("push", event, instant(now))[0])

    def test_manual_run_can_be_explicitly_exempt_at_any_hour(self):
        for hour in [0, 8, 15, 19, 20, 23]:
            now = instant(f"2026-12-07T{hour:02}:00:00+08:00")
            self.assertTrue(window.decide("workflow_dispatch", {}, now, allow_manual=True)[0])
        self.assertFalse(window.decide("workflow_dispatch", {}, instant("2026-12-07T15:00:00+08:00"))[0])

    def test_invalid_and_unsupported_pushes_fail_closed(self):
        now = instant("2026-12-07T21:00:00+08:00")
        event = push_event("2026-12-07T20:00:00+08:00")
        for changed in [dict(event, deleted=True), dict(event, ref="refs/heads/other")]:
            self.assertFalse(window.decide("push", changed, now)[0])
        self.assertFalse(window.decide("pull_request", event, now)[0])
        for timestamp in [None, True, "invalid", "2026-12-07T20:00:00"]:
            with self.subTest(timestamp=timestamp):
                with self.assertRaises(ValueError):
                    window.decide("push", dict(event, repository={"pushed_at": timestamp}), now)

    def test_push_time_accepts_epoch_and_iso_formats(self):
        expected = instant("2026-12-07T20:00:00+08:00")
        for value in [int(expected.timestamp()), str(int(expected.timestamp())), "2026-12-07T12:00:00Z"]:
            self.assertEqual(window.push_datetime(value), expected)

    def test_future_push_time_is_rejected(self):
        with self.assertRaises(ValueError):
            window.decide("push", push_event("2026-12-07T22:00:00+08:00"),
                          instant("2026-12-07T21:00:00+08:00"))

    def test_cli_gate_and_pre_deployment_check_have_distinct_exit_codes(self):
        with tempfile.TemporaryDirectory(prefix="deployment-window-") as temp:
            root = Path(temp)
            event_file = root / "event.json"
            event_file.write_text(json.dumps(push_event("2026-12-07T15:00:00+08:00")))
            for arguments, expected_code in [([], 0), (["--require-open"], window.CLOSED)]:
                output = root / ("output-" + str(expected_code))
                summary = root / ("summary-" + str(expected_code))
                env = {"GITHUB_EVENT_PATH": str(event_file), "GITHUB_EVENT_NAME": "push",
                       "GITHUB_OUTPUT": str(output), "GITHUB_STEP_SUMMARY": str(summary)}
                with patch.dict(os.environ, env), contextlib.redirect_stdout(io.StringIO()):
                    code = window.main(arguments, now=instant("2026-12-07T21:00:00+08:00"))
                self.assertEqual(code, expected_code)
                self.assertEqual(output.read_text(), "allowed=false\n")
                self.assertIn("not made during today's", summary.read_text())

    def test_cli_manual_override_and_invalid_input(self):
        with tempfile.TemporaryDirectory(prefix="deployment-window-") as temp:
            event_file = Path(temp) / "event.json"
            event_file.write_text("{}")
            env = {"GITHUB_EVENT_PATH": str(event_file), "GITHUB_EVENT_NAME": "workflow_dispatch",
                   "GITHUB_OUTPUT": "", "GITHUB_STEP_SUMMARY": ""}
            with patch.dict(os.environ, env), contextlib.redirect_stdout(io.StringIO()):
                code = window.main(["--require-open", "--allow-manual"],
                                   now=instant("2026-12-07T09:00:00+08:00"))
            self.assertEqual(code, 0)
            event_file.write_text("SECRET-CANARY")
            captured = io.StringIO()
            with patch.dict(os.environ, env), contextlib.redirect_stdout(captured):
                code = window.main([], now=datetime.now(timezone.utc))
            self.assertEqual(code, 1)
            self.assertNotIn("SECRET-CANARY", captured.getvalue())


if __name__ == "__main__":
    unittest.main()
