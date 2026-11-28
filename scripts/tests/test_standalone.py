"""Each skill must work when its folder is copied somewhere on its own.

Run: python3 -m unittest scripts/tests/test_standalone.py -v
"""
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILLS = sorted(p.parent for p in (ROOT / "plugin" / "skills").glob("*/SKILL.md"))
MOTION = ("animate-chimp", "choreograph-chimp", "review-animations-chimp")


def run(*args, cwd):
    return subprocess.run([sys.executable, "-B", *map(str, args)], cwd=cwd, capture_output=True, text=True)


class Standalone(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.alone = Path(tmp.name) / "skills"
        self.project = Path(tmp.name) / "project"
        self.project.mkdir()

    def copy(self, skill):
        return Path(shutil.copytree(skill, self.alone / skill.name, ignore=shutil.ignore_patterns("__pycache__")))

    def test_skills_are_found(self):
        self.assertGreaterEqual(len(SKILLS), 15)

    def test_each_copy_validates(self):
        for skill in SKILLS:
            with self.subTest(skill=skill.name):
                proc = run(ROOT / "scripts" / "skill_validator.py", "--strict", self.copy(skill), cwd=self.project)
                self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)

    def test_each_script_starts_from_another_folder(self):
        for skill in SKILLS:
            copy = self.copy(skill)
            for script in sorted(copy.glob("scripts/*.py")):
                with self.subTest(script=f"{skill.name}/{script.name}"):
                    proc = run(script, "--help", cwd=self.project)
                    # 2 is the usage exit of scripts that take positional arguments only
                    self.assertIn(proc.returncode, (0, 2), proc.stderr)
                    self.assertNotIn("Traceback", proc.stderr)

    def test_motion_check_reads_its_own_tokens(self):
        # The token block is valid, so M011 (missing or stale) or M006 (not from
        # tokens) would mean the copy could not read assets/tokens.css.
        for name in MOTION:
            with self.subTest(skill=name):
                copy = self.copy(ROOT / "plugin" / "skills" / name)
                css = self.project / "globals.css"
                css.write_text((copy / "assets" / "tokens.css").read_text(encoding="utf-8"), encoding="utf-8")
                (self.project / "a.tsx").write_text(
                    "'use client';\nexport const A = () => <div className=\"transition-opacity "
                    "ease-out-strong duration-(--motion-duration-popup) motion-reduce:transition-none\" />;\n",
                    encoding="utf-8",
                )
                code = (
                    "import sys; sys.path.insert(0, sys.argv[1]); import check_motion as c; "
                    "curves, durations, version = c.load_tokens(); assert curves and durations and version"
                )
                proc = run("-c", code, copy / "scripts", cwd=self.project)
                self.assertEqual(proc.returncode, 0, proc.stderr)
                proc = run(copy / "scripts" / "check_motion.py", "a.tsx", "globals.css", "--globals", "globals.css", cwd=self.project)
                self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
                self.assertNotIn("M011", proc.stdout)
                self.assertNotIn("M006", proc.stdout)


class SharedCopies(unittest.TestCase):
    def test_motion_copies_are_in_step(self):
        proc = run(ROOT / "scripts" / "sync_shared.py", "--check", cwd=ROOT)
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)


if __name__ == "__main__":
    unittest.main()
