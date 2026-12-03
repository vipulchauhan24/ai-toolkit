"""The lab builds, and every matrix page passes check_ui.mjs.

This is the kit's check in a browser (lab/scripts/check-kit.mjs). The test builds the lab and runs the quick check:
every matrix page at five widths in light and dark, the default look. The full check, which adds compact density,
three radius sets and four palettes, is `pnpm check` in lab/ and takes about a minute and a half for six pages.

The lab needs its packages (`pnpm install` in lab/) and Playwright with a Chromium. When they are missing the test is
skipped with that reason: set them up first, nothing here installs them.

Run: python3 -m unittest scripts/tests/test_lab.py -v
"""
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LAB = ROOT / "lab"


class Lab(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        for tool in ("node", "pnpm"):
            if shutil.which(tool) is None:
                raise unittest.SkipTest(f"{tool} is missing: set it up first (setup-chimp lists what the skills need)")
        if not (LAB / "node_modules").is_dir():
            raise unittest.SkipTest("the lab's packages are not installed: run `pnpm install` in lab/")

    def test_the_lab_builds_and_every_matrix_page_passes_the_browser_check(self):
        built = subprocess.run(["pnpm", "build"], cwd=LAB, capture_output=True, text=True, timeout=300)
        self.assertEqual(built.returncode, 0, built.stdout[-2000:] + built.stderr[-2000:])
        self.assertTrue((LAB / ".next" / "BUILD_ID").exists())
        done = subprocess.run(["node", "scripts/check-kit.mjs", "--quick"], cwd=LAB, capture_output=True, text=True, timeout=600)
        if done.returncode == 3:
            raise unittest.SkipTest(done.stderr.strip())
        self.assertEqual(done.returncode, 0, done.stdout[-3000:] + done.stderr[-1000:])
        self.assertIn("SUMMARY 0 FAIL", done.stdout)


if __name__ == "__main__":
    unittest.main()
