"""Exercise directory rollback with isolated Nginx, HTTP and sudo substitutes."""

import os
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile
import unittest


SCRIPT = Path(__file__).with_name("deploy-frontend.sh")
RELEASE_ID = "abcdef123456-123-1"


class DeploymentTest(unittest.TestCase):
    """Verify real filesystem transitions without contacting a server."""

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="frontend deployment ")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.site = self.root / "site with spaces"
        self.site.mkdir()
        self.bin = self.root / "bin"
        self.bin.mkdir()
        self.env = dict(os.environ, PATH=f"{self.bin}:{os.environ['PATH']}", SITE=str(self.site))
        (self.site / "nginx.pid").write_text("12345\n")
        (self.site / "nginx.generation").write_text("0\n")
        self.tool("sudo", '#!/usr/bin/env bash\nshift\nexec "$@"\n')
        self.tool("sleep", '#!/usr/bin/env bash\nexit 0\n')
        self.tool("ps", '''#!/usr/bin/env bash
echo '12345 1 nginx: master process /usr/sbin/nginx'
generation=$(cat "$SITE/nginx.generation")
echo "$((20000 + generation)) 12345 nginx: worker process"
''')
        # Match flock's inherited-descriptor locking on macOS as well as Linux.
        self.tool("flock", f"#!{sys.executable}\nimport fcntl, sys\nfcntl.flock(int(sys.argv[-1]), fcntl.LOCK_EX)\n")
        self.tool("nginx", """#!/usr/bin/env bash
echo "$*" >> "$SITE/nginx.calls"
if [[ "$1" == -t && "${FAIL_CONFIG:-0}" == 1 ]]; then exit 1; fi
if [[ "$1" == -s && "${FAIL_RELOAD:-0}" == 1 && ! -f "$SITE/reload.failed" ]]; then
  touch "$SITE/reload.failed"
  exit 1
fi
if [[ "$1" == -s ]]; then
  if [[ "${ASYNC_RELOAD_FAIL:-0}" == 1 && ! -f "$SITE/async.failed" ]]; then
    touch "$SITE/async.failed"
    exit 0
  fi
  generation=$(cat "$SITE/nginx.generation")
  echo "$((generation + 1))" > "$SITE/nginx.generation"
fi
""")
        self.tool("curl", """#!/usr/bin/env bash
if [[ "${FAIL_HEALTH:-0}" == 1 && -f "$SITE/dist/__deployment.txt" ]]; then exit 22; fi
if [[ "${FAIL_ROLLBACK_HEALTH:-0}" == 1 && ! -f "$SITE/dist/__deployment.txt" ]]; then exit 22; fi
while (( $# )); do
  if [[ "$1" == -o ]]; then
    if [[ "${WRONG_RELEASE:-0}" == 1 && -f "$SITE/dist/__deployment.txt" ]]; then
      echo stale-release > "$2"
    else
      if [[ -f "$SITE/dist/__deployment.txt" ]]; then
        cp "$SITE/dist/__deployment.txt" "$2"
      else
        cp "$SITE/dist/index.html" "$2"
      fi
    fi
    exit
  fi
  shift
done
exit 2
""")
        self.tool("mv", """#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
if [[ "${FAIL_ACTIVATION:-0}" == 1 && "$2" == */dist-2.2.8 ]]; then exit 1; fi
exec /bin/mv "$@"
""")
        self.archive = self.site / ".frontend-123-1.tgz"
        payload = self.root / "dist-2.2.8"
        payload.mkdir()
        (payload / "index.html").write_text("new index")
        (payload / "__deployment.txt").write_text(RELEASE_ID + "\n")
        with tarfile.open(self.archive, "w:gz") as archive:
            archive.add(payload, arcname=payload.name)
        (self.site / "dist").mkdir()
        (self.site / "dist/index.html").write_text("old index")
        (self.site / "dist.bak").mkdir()
        (self.site / "dist.bak/index.html").write_text("older index")

    def tool(self, name, source):
        path = self.bin / name
        path.write_text(source)
        path.chmod(0o755)

    def deploy(self, *, recovery_preserved=False, **flags):
        result = subprocess.run(
            ["bash", str(SCRIPT), str(self.site), self.archive.name, "dist-2.2.8",
             RELEASE_ID, "http://127.0.0.1:8080", str(self.bin / "nginx"), str(self.site / "nginx.pid")],
            env=dict(self.env, **flags), capture_output=True, text=True, timeout=30,
        )
        staging = [p for p in self.site.glob(".frontend-deploy.*") if p.is_dir()]
        if recovery_preserved:
            self.assertTrue(self.archive.exists(), result.stderr)
            self.assertEqual(len(staging), 1, result.stderr)
        else:
            self.assertFalse(self.archive.exists(), result.stderr)
            self.assertEqual(staging, [], result.stderr)
        return result

    def assert_old_restored(self, result):
        self.assertNotEqual(result.returncode, 0, result.stdout)
        self.assertEqual((self.site / "dist/index.html").read_text(), "old index")
        self.assertFalse((self.site / "dist.bak").exists())
        self.assertFalse((self.site / "dist/dist.bak").exists())

    def test_success_keeps_current_backup(self):
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((self.site / "dist/index.html").read_text(), "new index")
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "old index")
        self.assertFalse((self.site / "dist-2.2.8").exists())

    def test_reload_failure_restores_old_dist_and_reloads(self):
        result = self.deploy(FAIL_RELOAD="1")
        self.assert_old_restored(result)
        self.assertEqual((self.site / "nginx.calls").read_text(), "-t\n-t\n-s reload\n-t\n-s reload\n")

    def test_health_failure_restores_old_dist(self):
        self.assert_old_restored(self.deploy(FAIL_HEALTH="1"))

    def test_wrong_http_release_restores_old_dist(self):
        self.assert_old_restored(self.deploy(WRONG_RELEASE="1"))

    def test_activation_failure_restores_old_dist(self):
        self.assert_old_restored(self.deploy(FAIL_ACTIVATION="1"))

    def test_preflight_failure_leaves_current_and_backup_untouched(self):
        result = self.deploy(FAIL_CONFIG="1")
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.site / "dist/index.html").read_text(), "old index")
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "older index")

    def test_corrupt_archive_does_not_touch_current(self):
        self.archive.write_bytes(b"not a tar archive")
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.site / "dist/index.html").read_text(), "old index")

    def test_first_deployment_failure_removes_new_dist(self):
        (self.site / "dist/index.html").unlink()
        (self.site / "dist").rmdir()
        result = self.deploy(FAIL_HEALTH="1")
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse((self.site / "dist").exists())
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "older index")

    def test_rollback_reload_failure_still_restores_files(self):
        self.tool("nginx", '#!/usr/bin/env bash\n[[ "$1" != -s ]]\n')
        result = self.deploy()
        self.assert_old_restored(result)
        self.assertIn("rollback reload failed", result.stderr)

    def test_term_after_backup_rename_restores_old_dist(self):
        self.tool("mv", '''#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
/bin/mv "$@" || exit $?
if [[ "$2" == dist && "$3" == dist.bak ]]; then kill -TERM "$PPID"; fi
exit 0
''')
        self.assert_old_restored(self.deploy())

    def test_term_after_activation_rename_restores_old_dist(self):
        self.tool("mv", '''#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
/bin/mv "$@" || exit $?
if [[ "$2" == */dist-2.2.8 && "$3" == dist ]]; then kill -TERM "$PPID"; fi
exit 0
''')
        self.assert_old_restored(self.deploy())

    def test_async_reload_failure_cannot_pass_on_http_marker(self):
        result = self.deploy(ASYNC_RELOAD_FAIL="1")
        self.assert_old_restored(result)
        self.assertIn("DEPLOY_RESULT=rolled_back", result.stdout)

    def test_rollback_http_failure_is_reported_as_unverified(self):
        result = self.deploy(FAIL_HEALTH="1", FAIL_ROLLBACK_HEALTH="1")
        self.assert_old_restored(result)
        self.assertIn("DEPLOY_RESULT=rollback_unverified", result.stdout)

    def test_backup_rename_failure_leaves_current_untouched(self):
        self.tool("mv", '''#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
if [[ "$2" == dist && "$3" == dist.bak ]]; then exit 1; fi
exec /bin/mv "$@"
''')
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.site / "dist/index.html").read_text(), "old index")
        self.assertIn("DEPLOY_RESULT=not_changed", result.stdout)

    def test_missing_master_fails_before_switch(self):
        self.tool("ps", '#!/usr/bin/env bash\nexit 0\n')
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.site / "dist/index.html").read_text(), "old index")
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "older index")

    def test_closed_ssh_log_pipes_do_not_interrupt_rollback(self):
        self.tool("mv", '''#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
/bin/mv "$@" || exit $?
if [[ "$2" == dist && "$3" == dist.bak ]]; then kill -TERM "$PPID"; fi
exit 0
''')
        self.assert_closed_log_pipes_allow_restoration()

    def test_closed_ssh_log_pipes_during_reload_timeout_allow_rollback(self):
        self.tool("nginx", '#!/usr/bin/env bash\nexit 0\n')
        self.assert_closed_log_pipes_allow_restoration()

    def assert_closed_log_pipes_allow_restoration(self):
        """Closing both readers reproduces lost SSH logs without terminating the recovery process."""
        process = subprocess.Popen(
            ["bash", str(SCRIPT), str(self.site), self.archive.name, "dist-2.2.8",
             RELEASE_ID, "http://127.0.0.1:8080", str(self.bin / "nginx"), str(self.site / "nginx.pid")],
            env=self.env, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        )
        process.stdout.close()
        process.stderr.close()
        try:
            self.assertNotEqual(process.wait(timeout=20), 0)
        finally:
            if process.poll() is None:
                process.kill()
                process.wait(timeout=5)
        self.assertTrue((self.site / "dist/index.html").is_file(), "Closed SSH pipes prevented file restoration")
        self.assertEqual((self.site / "dist/index.html").read_text(), "old index")
        self.assertFalse((self.site / "dist.bak").exists())

    def interrupt_after_rename(self, phase, signal):
        """Deliver a signal after the actual filesystem change, before mv returns."""
        condition = {
            "backup": '[[ "$2" == dist && "$3" == dist.bak ]]',
            "activation": '[[ "$2" == */dist-2.2.8 && "$3" == dist ]]',
            "restore": '[[ "$2" == dist.bak && "$3" == dist ]]',
        }[phase]
        self.tool("mv", '#!/usr/bin/env bash\n'
                  'if [[ "$1" == -T ]]; then shift; fi\n'
                  '/bin/mv "$@" || exit $?\n'
                  f'if {condition}; then kill -{signal} "$PPID"; fi\nexit 0\n')

    def test_hup_after_backup_rename_restores_old_dist(self):
        self.interrupt_after_rename("backup", "HUP")
        self.assert_old_restored(self.deploy())

    def test_int_after_backup_rename_restores_old_dist(self):
        self.interrupt_after_rename("backup", "INT")
        self.assert_old_restored(self.deploy())

    def test_hup_after_activation_rename_restores_old_dist(self):
        self.interrupt_after_rename("activation", "HUP")
        self.assert_old_restored(self.deploy())

    def test_int_after_activation_rename_restores_old_dist(self):
        self.interrupt_after_rename("activation", "INT")
        self.assert_old_restored(self.deploy())

    def test_term_during_recovery_does_not_abort_confirmation(self):
        self.interrupt_after_rename("restore", "TERM")
        result = self.deploy(FAIL_HEALTH="1")
        self.assert_old_restored(result)
        self.assertIn("DEPLOY_RESULT=rolled_back", result.stdout)

    def test_failure_moving_new_dist_preserves_backup_and_recovery_files(self):
        self.tool("mv", '''#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
if [[ "$2" == dist && "$3" == */failed-dist ]]; then exit 1; fi
exec /bin/mv "$@"
''')
        result = self.deploy(recovery_preserved=True, FAIL_HEALTH="1")
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "old index")
        self.assertIn("DEPLOY_RESULT=rollback_failed", result.stdout)
        self.assertNotIn("DEPLOY_RESULT=rolled_back", result.stdout)

    def test_failure_restoring_backup_preserves_old_and_failed_new_versions(self):
        self.tool("mv", '''#!/usr/bin/env bash
if [[ "$1" == -T ]]; then shift; fi
if [[ "$2" == dist.bak && "$3" == dist ]]; then exit 1; fi
exec /bin/mv "$@"
''')
        result = self.deploy(recovery_preserved=True, FAIL_HEALTH="1")
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse((self.site / "dist").exists())
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "old index")
        failed = next(self.site.glob(".frontend-deploy.*/failed-dist/index.html"))
        self.assertEqual(failed.read_text(), "new index")
        self.assertIn("DEPLOY_RESULT=rollback_failed", result.stdout)

    def test_previous_release_marker_is_verified_after_rollback(self):
        (self.site / "dist/__deployment.txt").write_text("previous-release\n")
        result = self.deploy(FAIL_RELOAD="1")
        self.assert_old_restored(result)
        self.assertEqual((self.site / "dist/__deployment.txt").read_text(), "previous-release\n")
        self.assertIn("DEPLOY_RESULT=rolled_back", result.stdout)

    def test_persistent_async_reload_failure_requires_manual_check(self):
        self.tool("nginx", '#!/usr/bin/env bash\nexit 0\n')
        result = self.deploy()
        self.assert_old_restored(result)
        self.assertIn("DEPLOY_RESULT=rollback_unverified", result.stdout)

    def test_first_deployment_interruption_removes_new_dist(self):
        (self.site / "dist/index.html").unlink()
        (self.site / "dist").rmdir()
        self.interrupt_after_rename("activation", "TERM")
        result = self.deploy()
        self.assertNotEqual(result.returncode, 0)
        self.assertFalse((self.site / "dist").exists())
        self.assertIn("DEPLOY_RESULT=first_deploy_failed", result.stdout)

    def test_old_active_worker_prevents_false_reload_success(self):
        self.tool("ps", '''#!/usr/bin/env bash
echo '12345 1 nginx: master process /usr/sbin/nginx'
generation=$(cat "$SITE/nginx.generation")
if (( generation == 1 )); then echo '20000 12345 nginx: worker process'; fi
echo "$((20000 + generation)) 12345 nginx: worker process"
''')
        result = self.deploy()
        self.assert_old_restored(result)
        self.assertIn("DEPLOY_RESULT=rolled_back", result.stdout)

    def test_draining_old_workers_do_not_prevent_success(self):
        self.tool("ps", '''#!/usr/bin/env bash
echo '12345 1 nginx: master process /usr/sbin/nginx'
generation=$(cat "$SITE/nginx.generation")
if (( generation > 0 )); then echo '20000 12345 nginx: worker process is shutting down'; fi
echo "$((20000 + generation)) 12345 nginx: worker process"
''')
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("DEPLOY_RESULT=success", result.stdout)


if __name__ == "__main__":
    unittest.main()
