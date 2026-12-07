"""Exercise deployment against an isolated real Nginx and real HTTP on loopback ports."""

import os
from pathlib import Path
import shlex
import shutil
import socket
import subprocess
import sys
import tarfile
import tempfile
import time
import unittest
from urllib.request import ProxyHandler, build_opener


SCRIPT = Path(__file__).with_name("deploy-frontend.sh").resolve()
RELEASE_ID = "abcdef-456-1"


class RealNginxDeploymentTest(unittest.TestCase):
    """Verify actual master/worker replacement and HTTP recovery without touching system Nginx."""

    def setUp(self):
        self.nginx = os.environ.get("TEST_NGINX_BIN") or shutil.which("nginx")
        self.assertTrue(self.nginx, "Install Nginx or set TEST_NGINX_BIN to run integration tests")
        self.temp = tempfile.TemporaryDirectory(prefix="frontend real nginx ")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.site = self.root / "site"
        (self.site / "dist").mkdir(parents=True)
        (self.site / "dist/index.html").write_text("old index\n")
        self.bin = self.root / "bin"
        self.bin.mkdir()
        (self.root / "logs").mkdir()
        self.pid_path = self.root / "nginx.pid"
        self.config = self.root / "nginx.conf"
        self.error_log = self.root / "error.log"
        with socket.socket() as reservation:
            reservation.bind(("127.0.0.1", 0))
            self.port = reservation.getsockname()[1]
        self.url = f"http://127.0.0.1:{self.port}"
        self.config.write_text(self.configuration())
        self.command = [self.nginx, "-p", str(self.root) + "/", "-c", str(self.config), "-e", str(self.error_log)]
        self.tool("sudo", '#!/usr/bin/env bash\nshift\nexec "$@"\n')
        # Linux CI uses real flock/mv. macOS needs only these two filesystem portability shims.
        if sys.platform == "darwin":
            self.tool("flock", f"#!{sys.executable}\nimport fcntl, sys\nfcntl.flock(int(sys.argv[-1]), fcntl.LOCK_EX)\n")
            self.tool("mv", '#!/usr/bin/env bash\nif [[ "$1" == -T ]]; then shift; fi\nexec /bin/mv "$@"\n')
        self.env = dict(os.environ, PATH=f"{self.bin}:{os.environ['PATH']}")
        self.wrapper = self.tool("nginx-under-test", '#!/usr/bin/env bash\nexec ' + shlex.join(self.command) + ' "$@"\n')
        output = self.error_log.open("a")
        self.addCleanup(output.close)
        self.process = subprocess.Popen(self.command, stdout=output, stderr=output)
        self.addCleanup(self.stop_nginx)
        deadline = time.monotonic() + 5
        while time.monotonic() < deadline:
            if self.process.poll() is not None:
                self.fail(self.error_log.read_text())
            try:
                if self.get("index.html") == b"old index\n":
                    break
            except OSError:
                pass
            time.sleep(0.05)
        else:
            self.fail("Isolated Nginx did not become ready")
        payload = self.root / "dist-1.0.0"
        payload.mkdir()
        (payload / "index.html").write_text("new index\n")
        (payload / "__deployment.txt").write_text(RELEASE_ID + "\n")
        self.archive = self.site / ".frontend-456-1.tgz"
        with tarfile.open(self.archive, "w:gz") as archive:
            archive.add(payload, arcname=payload.name)

    def configuration(self, extra_listener=""):
        root_user = "user root;" if os.geteuid() == 0 else ""
        return f'''daemon off;
master_process on;
{root_user}
worker_processes 2;
pid "{self.pid_path}";
error_log "{self.error_log}" notice;
events {{ worker_connections 64; }}
http {{
  access_log off;
  default_type text/plain;
  server {{
    listen 127.0.0.1:{self.port};
    {extra_listener}
    root "{self.site}/dist";
  }}
}}
'''

    def tool(self, name, source):
        path = self.bin / name
        path.write_text(source)
        path.chmod(0o755)
        return path

    def get(self, filename):
        with build_opener(ProxyHandler({})).open(f"{self.url}/{filename}", timeout=2) as response:
            return response.read()

    def stop_nginx(self):
        if self.process.poll() is None:
            self.process.terminate()
            try:
                self.process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.process.kill()
                self.process.wait(timeout=5)

    def deploy(self, url=None):
        return subprocess.run(
            ["bash", str(SCRIPT), str(self.site), self.archive.name, "dist-1.0.0", RELEASE_ID,
             url or self.url, str(self.wrapper), str(self.pid_path)],
            env=self.env, capture_output=True, text=True, timeout=45,
        )

    def test_success_serves_new_release_and_keeps_backup(self):
        result = self.deploy()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("DEPLOY_RESULT=success", result.stdout)
        self.assertEqual(self.get("index.html"), b"new index\n")
        self.assertEqual(self.get("__deployment.txt"), (RELEASE_ID + "\n").encode())
        self.assertEqual((self.site / "dist.bak/index.html").read_text(), "old index\n")

    def test_real_async_bind_failure_rolls_back_and_serves_old_release(self):
        blocker = socket.socket()
        self.addCleanup(blocker.close)
        blocker.bind(("127.0.0.1", 0))
        blocker.listen()
        port = blocker.getsockname()[1]
        good = self.root / "nginx.good.conf"
        bad = self.root / "nginx.bind-conflict.conf"
        good.write_text(self.configuration())
        bad.write_text(self.configuration(f"listen 127.0.0.1:{port};"))
        injected = self.root / "injected"
        signal_status = self.root / "signal-status"
        preflight_log = self.root / "conflict-preflight.log"
        command = shlex.join(self.command)
        quote = shlex.quote
        self.tool("nginx-under-test", f'''#!/usr/bin/env bash
if [[ "$1" == -s && ! -e {quote(str(injected))} ]]; then
  touch {quote(str(injected))}
  cp {quote(str(bad))} {quote(str(self.config))}
  {command} -t > {quote(str(preflight_log))} 2>&1 || exit $?
  {command} "$@"
  status=$?
  printf '%s\\n' "$status" > {quote(str(signal_status))}
  for ((attempt=0; attempt<100; attempt++)); do
    if grep -Fq 'still could not bind' {quote(str(self.error_log))}; then break; fi
    sleep 0.1
  done
  cp {quote(str(good))} {quote(str(self.config))}
  exit "$status"
fi
exec {command} "$@"
''')
        result = self.deploy()
        self.assertEqual(signal_status.read_text().strip(), "0", result.stderr)
        self.assertIn("test is successful", preflight_log.read_text())
        self.assertIn("still could not bind", self.error_log.read_text())
        self.assertNotEqual(result.returncode, 0, result.stdout)
        self.assertIn("DEPLOY_RESULT=rolled_back", result.stdout, result.stderr)
        self.assertEqual(self.get("index.html"), b"old index\n")
        self.assertFalse((self.site / "dist.bak").exists())
        self.assertFalse((self.site / "dist/dist.bak").exists())

    def test_real_http_failure_restores_files_but_does_not_claim_verified_recovery(self):
        result = self.deploy(self.url + "/missing-site")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("DEPLOY_RESULT=rollback_unverified", result.stdout, result.stderr)
        self.assertEqual(self.get("index.html"), b"old index\n")
        self.assertFalse((self.site / "dist.bak").exists())


if __name__ == "__main__":
    unittest.main()
