"""Exercise the real process parsers with ps output that depends on format-option syntax."""

import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SCRIPT = next(Path(__file__).parent.glob("deploy-*.sh"))
FRONTEND = SCRIPT.name == "deploy-frontend.sh"
FUNCTION = "active_workers" if FRONTEND else "app_processes"


class ProcessListingTest(unittest.TestCase):
    """Prevent ps header parsing differences from hiding a running service."""

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="process-listing-")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        executable = self.root / "ps"
        executable.write_text(f"#!{sys.executable}\n" + """
import os
import sys

rows = os.environ["PROCESS_ROWS"]
# Some ps personalities treat everything after the first '=' as a column header.
if any(argument.startswith("pid=,") for argument in sys.argv[1:]):
    print(",ppid=,args=" if os.environ["PROCESS_KIND"] == "frontend" else ",lstart=,args=")
    for row in rows.splitlines():
        if row.strip():
            print(row.split()[0])
else:
    print(rows, end="")
""")
        executable.chmod(0o700)

    def invoke(self, rows):
        """Source only the parser so the test cannot run deployment initialization."""
        source = SCRIPT.read_text()
        start = source.index(FUNCTION + "() {\n")
        end = source.index("\n}", start) + 2
        command = "active_workers 1542" if FRONTEND else "app_processes"
        return subprocess.run(
            ["bash", "-c", "set -Eeuo pipefail\n" + source[start:end] + "\n" + command],
            cwd=self.root,
            env=dict(os.environ, PATH=f"{self.root}:{os.environ['PATH']}",
                     PROCESS_ROWS=rows, PROCESS_KIND="frontend" if FRONTEND else "backend"),
            capture_output=True, text=True, timeout=10,
        )

    def test_running_process_survives_ps_header_personality(self):
        if FRONTEND:
            rows = ("1542 1 nginx: master process /usr/local/nginx/sbin/nginx\n"
                    "7498 1542 nginx: worker process\n")
            expected = "7498\n"
        else:
            rows = f"12345 Mon Dec 7 21:00:00 2026 /usr/bin/java -jar {self.root}/healthy.jar\n"
            expected = "12345:MonDec721:00:002026\n"
        result = self.invoke(rows)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, expected)

    def test_other_instances_and_draining_workers_are_excluded(self):
        if FRONTEND:
            rows = ("1542 1 nginx: master process /usr/local/nginx/sbin/nginx\n"
                    "7498 1542 nginx: worker process\n"
                    "7500 1542 nginx: worker process is shutting down\n"
                    "8000 9999 nginx: worker process\n")
            expected = "7498\n"
        else:
            rows = (f"12345 Mon Dec 7 21:00:00 2026 /usr/bin/java -jar {self.root}/healthy.jar\n"
                    f"23456 Mon Dec 7 21:00:00 2026 /usr/bin/java -jar {self.root}/healthy.jar.bak\n"
                    "34567 Mon Dec 7 21:00:00 2026 /usr/bin/java -jar /another/healthy.jar\n")
            expected = "12345:MonDec721:00:002026\n"
        result = self.invoke(rows)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, expected)

    def test_missing_service_is_not_reported_as_running(self):
        result = self.invoke("")
        self.assertEqual(result.stdout, "")
        if FRONTEND:
            self.assertNotEqual(result.returncode, 0)
        else:
            self.assertEqual(result.returncode, 0)


if __name__ == "__main__":
    unittest.main()
