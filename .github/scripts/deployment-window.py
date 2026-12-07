"""Enforce the Shanghai deployment window using push-event time and the current clock."""

import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
from zoneinfo import ZoneInfo


SHANGHAI = ZoneInfo("Asia/Shanghai")
CLOSED = 78


def push_datetime(value):
    """Read GitHub's frozen push timestamp without substituting commit-author time."""
    if isinstance(value, bool) or value is None:
        raise ValueError("Missing push time")
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value, timezone.utc).astimezone(SHANGHAI)
    if isinstance(value, str):
        if value.isdigit():
            return datetime.fromtimestamp(int(value), timezone.utc).astimezone(SHANGHAI)
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            raise ValueError("Push time must include a timezone")
        return parsed.astimezone(SHANGHAI)
    raise ValueError("Invalid push time")


def decide(event_name, event, now, allow_manual=False):
    """Allow a same-evening push only while deployment may still start before midnight."""
    if now.tzinfo is None:
        raise ValueError("Current time must include a timezone")
    local = now.astimezone(SHANGHAI)
    if event_name == "workflow_dispatch" and allow_manual:
        return True, "Manual deployment is exempt from the automatic deployment window."
    if event_name not in ("push", "workflow_dispatch"):
        return False, "This event is not permitted to deploy."
    if not 20 <= local.hour < 24:
        return False, "Deployment starts are allowed only at 20:00–23:59 Asia/Shanghai."
    if event_name == "push":
        if event.get("deleted") or event.get("ref") != "refs/heads/master":
            return False, "Only a push to the existing master branch may deploy."
        pushed = push_datetime(event.get("repository", {}).get("pushed_at"))
        if pushed.date() != local.date() or not 20 <= pushed.hour < 24:
            return False, "This push was not made during today's 20:00–23:59 deployment window."
        if pushed > local:
            raise ValueError("Push time is in the future")
    return True, "Deployment window is open (20:00–23:59 Asia/Shanghai)."


def main(argv=None, now=None):
    """Write a job gate result, or return 78 when a pre-upload/start check closes."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--require-open", action="store_true")
    parser.add_argument("--allow-manual", action="store_true")
    args = parser.parse_args(argv)
    try:
        event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
        allowed, reason = decide(
            os.environ["GITHUB_EVENT_NAME"], event,
            now if now is not None else datetime.now(timezone.utc),
            allow_manual=args.allow_manual,
        )
    except (KeyError, ValueError, TypeError, OSError, OverflowError):
        print("::error::Cannot determine the deployment window safely; deployment is blocked.")
        return 1

    output = os.environ.get("GITHUB_OUTPUT")
    if output:
        with open(output, "a") as stream:
            stream.write(f"allowed={str(allowed).lower()}\n")
    print(reason)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a") as stream:
            stream.write(reason + "\n\n")
    return CLOSED if args.require_open and not allowed else 0


if __name__ == "__main__":
    raise SystemExit(main())
