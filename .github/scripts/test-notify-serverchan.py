"""Validate notification requests and outcome wording without sending real pushes."""

import contextlib
import importlib.util
import io
import json
from pathlib import Path
import sys
import unittest
from urllib.parse import parse_qs


sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("notify_serverchan", Path(__file__).with_name("notify-serverchan.py"))
notify = importlib.util.module_from_spec(spec)
spec.loader.exec_module(notify)


class NotificationTest(unittest.TestCase):
    """Verify API validation, secret handling and conservative failure summaries."""

    def setUp(self):
        output = contextlib.ExitStack()
        self.addCleanup(output.close)
        output.enter_context(contextlib.redirect_stdout(io.StringIO()))
        self.env = {
            "SERVERCHAN_SENDKEY": "SCTtestkey",
            "DEPLOY_JOB_RESULT": "success", "DEPLOYMENT_STATE": "success",
            "GITHUB_REPOSITORY": "example/frontend", "GITHUB_REF_NAME": "master",
            "GITHUB_SHA": "abcdef", "GITHUB_RUN_ID": "123", "GITHUB_RUN_ATTEMPT": "2",
            "RELEASE_DIR": "dist-2.2.8", "GITHUB_ACTOR": "deploy-user",
        }

    def test_sct_request_contains_encoded_summary_and_log_link(self):
        calls = []

        def opener(request, timeout):
            calls.append(request)
            self.assertEqual(timeout, 15)
            self.assertEqual(request.full_url, "https://sctapi.ftqq.com/SCTtestkey.send")
            self.assertEqual(request.get_method(), "POST")
            payload = parse_qs(request.data.decode())
            self.assertIn("部署成功", payload["title"][0])
            self.assertIn("dist-2.2.8", payload["desp"][0])
            self.assertIn("https://github.com/example/frontend/actions/runs/123", payload["desp"][0])
            return io.BytesIO(b'{"code":0}')

        self.assertTrue(notify.send_notification(self.env, opener))
        self.assertEqual(len(calls), 1)

    def test_sc3_key_selects_uid_endpoint(self):
        self.env["SERVERCHAN_SENDKEY"] = "sctp12345tTestkey"

        def opener(request, timeout):
            self.assertEqual(request.full_url, "https://12345.push.ft07.com/send/sctp12345tTestkey.send")
            return io.BytesIO(b'{"code":0}')

        self.assertTrue(notify.send_notification(self.env, opener))

    def test_api_failure_and_invalid_response_are_not_success(self):
        for response in ({"code": 1}, {"code": "0"}, {"code": False}, {}, []):
            with self.subTest(response=response):
                self.assertFalse(notify.send_notification(
                    self.env, lambda request, timeout: io.BytesIO(json.dumps(response).encode())))

    def test_non_json_response_is_not_success(self):
        self.assertFalse(notify.send_notification(self.env, lambda request, timeout: io.BytesIO(b"invalid")))

    def test_missing_or_malformed_key_does_not_send(self):
        for key in ("", "SCTbad/key", "sctpinvalid", "legacy-key"):
            self.env["SERVERCHAN_SENDKEY"] = key

            def opener(request, timeout):
                self.fail("An invalid credential must not result in an API request")

            self.assertFalse(notify.send_notification(self.env, opener))

    def test_network_exception_does_not_expose_credential(self):
        def opener(request, timeout):
            raise RuntimeError(request.full_url)

        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            self.assertFalse(notify.send_notification(self.env, opener))
        self.assertIn("::warning::", output.getvalue())
        self.assertNotIn(self.env["SERVERCHAN_SENDKEY"], output.getvalue())

    def test_outcomes_never_claim_unconfirmed_rollback(self):
        cases = [
            ("failure", "rolled_back", "已确认回滚"),
            ("failure", "rollback_failed", "回滚需人工检查"),
            ("failure", "rollback_unverified", "回滚需人工检查"),
            ("failure", "first_deploy_failed", "无旧版本可恢复"),
            ("failure", "not_started", "未切换线上目录"),
            ("failure", "not_changed", "未切换线上目录"),
            ("failure", "unknown", "待确认"),
            ("failure", "success", "待确认"),
            ("cancelled", "rolled_back", "服务器状态待检查"),
            ("skipped", "", "部署未执行"),
        ]
        for job, state, expected in cases:
            with self.subTest(job=job, state=state):
                title, _ = notify.notification_message(dict(self.env, DEPLOY_JOB_RESULT=job, DEPLOYMENT_STATE=state))
                self.assertIn(expected, title)
                self.assertNotIn("部署成功", title)

    def test_message_excludes_server_credentials(self):
        env = dict(self.env, FRONTEND_SSH_HOST="private-host", FRONTEND_SSH_KEY="private-key",
                   FRONTEND_DEPLOY_PATH="private-path")
        title, description = notify.notification_message(env)
        for secret in ("private-host", "private-key", "private-path", "SCTtestkey"):
            self.assertNotIn(secret, title + description)


if __name__ == "__main__":
    unittest.main()
