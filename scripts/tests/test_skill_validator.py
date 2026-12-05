"""Tests for the `hooks` field of scripts/skill_validator.py.

A skill that builds declares a Stop hook in its frontmatter (the gate). The validator must read that block, accept the command the
gate expects, and refuse what Phase 0 showed to be wrong: a command that uses CLAUDE_SKILL_DIR (it is empty inside a hook), one that is
not guarded (it would run in every project), one with no timeout.

Run: python3 -m unittest scripts/tests/test_skill_validator.py -v
"""
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VALIDATOR = ROOT / "scripts" / "skill_validator.py"

# the command the gate answers to, character for character (test_gate.py holds the same string)
COMMAND = 'test -f "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" || exit 0; exec node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop'


def block(command=COMMAND, event="Stop", timeout="          timeout: 600\n", kind="command"):
    return f"hooks:\n  {event}:\n    - hooks:\n        - type: {kind}\n{timeout}          command: '{command}'\n"


class Hooks(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.skill = Path(self._tmp.name) / "trimmer-chimp"
        shutil.copytree(ROOT / "plugin" / "skills" / "trimmer-chimp", self.skill)
        self.original = (self.skill / "SKILL.md").read_text()

    def validate(self, hooks):
        text = self.original
        if hooks:
            i = text.index("\n---", 4)
            text = text[: i + 1] + hooks + text[i + 1 :]
        (self.skill / "SKILL.md").write_text(text)
        done = subprocess.run(["python3", str(VALIDATOR), "--json", str(self.skill)], capture_output=True, text=True, timeout=60)
        findings = json.loads(done.stdout)[0]["findings"]
        return {f["rule"]: f["severity"] for f in findings if f["rule"].startswith("hooks") or f["rule"].startswith("frontmatter")}

    def test_the_gates_hook_is_accepted_and_the_field_is_known(self):
        self.assertEqual(self.validate(block()), {})

    def test_the_command_in_the_tests_is_the_one_the_gate_documents(self):
        header = (ROOT / "shared" / "gate" / "gate.mjs").read_text()
        self.assertIn(COMMAND.replace("'", ""), header.replace("'", ""))

    def test_a_skill_dir_in_the_command_is_an_error(self):
        found = self.validate(block('test -f ${CLAUDE_SKILL_DIR}/gate.mjs || exit 0; node ${CLAUDE_SKILL_DIR}/gate.mjs stop'))
        self.assertEqual(found.get("hooks-skill-dir"), "error")

    def test_a_command_that_is_not_guarded_warns(self):
        self.assertEqual(self.validate(block('node "$CLAUDE_PROJECT_DIR/.agent/gate/gate.mjs" stop')).get("hooks-unguarded"), "warn")

    def test_a_hook_with_no_timeout_warns(self):
        self.assertEqual(self.validate(block(timeout="")).get("hooks-timeout"), "warn")

    def test_an_event_that_is_not_a_hook_event_warns(self):
        self.assertEqual(self.validate(block(event="Finished")).get("hooks-event"), "warn")

    def test_a_hook_that_is_not_a_command_is_an_error(self):
        self.assertEqual(self.validate(block(kind="prompt")).get("hooks-shape"), "error")

    def test_hooks_that_are_not_a_block_are_an_error(self):
        self.assertEqual(self.validate("hooks: yes\n").get("hooks-shape"), "error")

    def test_a_block_with_no_event_is_an_error(self):
        self.assertEqual(self.validate("hooks:\n  - nothing\n").get("hooks-shape"), "error")

    def test_the_field_is_no_longer_reported_as_unknown(self):
        self.assertNotIn("frontmatter-unknown-field", self.validate(block()))

    def test_strict_mode_fails_on_a_hook_warning(self):
        self.validate(block(timeout=""))
        done = subprocess.run(["python3", str(VALIDATOR), "--strict", str(self.skill)], capture_output=True, text=True, timeout=60)
        self.assertEqual(done.returncode, 1)


if __name__ == "__main__":
    unittest.main()
