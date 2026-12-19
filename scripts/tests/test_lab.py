"""The lab builds, and every matrix page passes check_ui.mjs.

This is the kit's check in a browser (lab/scripts/check-kit.mjs). The test builds the lab and runs the quick check:
every matrix page at five widths in light and dark, the default look. The full check, which adds compact density,
three radius sets and four palettes, is `pnpm check` in lab/ and takes about a minute and a half for six pages.

The lab needs its packages (`pnpm install` in lab/) and Playwright with a Chromium. When they are missing the test is
skipped with that reason: set them up first, nothing here installs them.

Run: python3 -m unittest scripts/tests/test_lab.py -v
"""
import os
import shutil
import signal
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LAB = ROOT / "lab"


def run_in_a_group(command, timeout):
    """subprocess.run in the lab, but a timeout stops the server the script started. check-kit and export-specimen start a
    server of their own (in a process group of its own) and stop it when they exit; a timeout that killed only the script left
    that server on its port, and the next run checked an old build. So a timeout asks the script to stop with SIGTERM, which
    makes it stop its server, and only if it does not, kills its group."""
    if not hasattr(os, "killpg"):
        return subprocess.run(command, cwd=LAB, capture_output=True, text=True, timeout=timeout)
    process = subprocess.Popen(command, cwd=LAB, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, start_new_session=True)
    try:
        out, err = process.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        process.send_signal(signal.SIGTERM)
        try:
            process.communicate(timeout=20)
        except subprocess.TimeoutExpired:
            os.killpg(process.pid, signal.SIGKILL)
            process.communicate()
        raise
    return subprocess.CompletedProcess(command, process.returncode, out, err)


class Lab(unittest.TestCase):
    built = None

    @classmethod
    def setUpClass(cls):
        for tool in ("node", "pnpm"):
            if shutil.which(tool) is None:
                raise unittest.SkipTest(f"{tool} is missing: set it up first (setup-chimp lists what the skills need)")
        if not (LAB / "node_modules").is_dir():
            raise unittest.SkipTest("the lab's packages are not installed: run `pnpm install` in lab/")
        cls.built = subprocess.run(["pnpm", "build"], cwd=LAB, capture_output=True, text=True, timeout=300)

    def test_the_lab_builds_and_every_matrix_page_passes_the_browser_check(self):
        self.assertEqual(self.built.returncode, 0, self.built.stdout[-2000:] + self.built.stderr[-2000:])
        self.assertTrue((LAB / ".next" / "BUILD_ID").exists())
        # every matrix page at five widths in light and dark: about 12 minutes on a slow machine, so the limit is 25
        done = run_in_a_group(["node", "scripts/check-kit.mjs", "--quick"], timeout=1500)
        if done.returncode == 3:
            raise unittest.SkipTest(done.stderr.strip())
        self.assertEqual(done.returncode, 0, done.stdout[-3000:] + done.stderr[-1000:])
        self.assertIn("SUMMARY 0 FAIL", done.stdout)

    def test_the_committed_specimen_is_the_lab_page_as_it_is_now(self):
        """shared/kit/specimen/ is generated from lab/app/specimen/page.tsx and the kit. After a change to either, run
        `pnpm specimen` in lab/ and commit the two files."""
        import tempfile
        self.assertEqual(self.built.returncode, 0, self.built.stdout[-2000:] + self.built.stderr[-2000:])
        with tempfile.TemporaryDirectory() as folder:
            done = run_in_a_group(["node", "scripts/export-specimen.mjs", "--out", folder], timeout=300)
            if done.returncode == 3:
                raise unittest.SkipTest(done.stderr.strip())
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
            for name in ("specimen.html", "specimen.css"):
                self.assertEqual((Path(folder) / name).read_text(), (ROOT / "shared" / "kit" / "specimen" / name).read_text(), f"{name} is stale: run `pnpm specimen` in lab/")


if __name__ == "__main__":
    unittest.main()
