"""Tests for the coder-chimp scripts.

Run: python3 -m unittest scripts/tests/test_coder.py -v
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = ROOT / "plugin" / "skills" / "coder-chimp" / "scripts"
REACT_RULES = ROOT / "plugin" / "skills" / "coder-chimp" / "references" / "react"

PLAN = """# Notes - Plan

## Phases

| Phase | Goal | Done when | Depends on |
| -- | -- | -- | -- |
| P1 | Save | a note is listed | - |
| P2 | Publish | the URL loads | P1 |

## Tasks

### P1: Save

| ID | Task | Type | Owner | Depends on | Touches | Done when | Requirements |
| -- | -- | -- | -- | -- | -- | -- | -- |
| T-001 | Add the store | code | agent | - | src/store.ts (new) | tests pass | FR-001 |
| T-002 | Add the list | code | agent | T-001 | src/components/ | tests pass | FR-001 |

### P2: Publish

| ID | Task | Type | Owner | Depends on | Touches | Done when | Requirements |
| -- | -- | -- | -- | -- | -- | -- | -- |
| T-003 | Create the host | cloud | human | - | - | URL answers | - |
| T-004 | Add the status page | code | agent | T-003 | src/status/ | tests pass | - |
"""


def run(*args, cwd):
    return subprocess.run([sys.executable, "-B", *map(str, args)], cwd=cwd, capture_output=True, text=True)


class TaskStatus(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        (self.dir / "plan.md").write_text(PLAN, encoding="utf-8")
        self.records = self.dir / "build" / "plan"

    def status(self, *args):
        return run(SCRIPTS / "task_status.py", *args, cwd=self.dir)

    def record(self, tid, status):
        self.records.mkdir(parents=True, exist_ok=True)
        (self.records / f"{tid}.md").write_text(f"# {tid}\n\n| Field | Value |\n| -- | -- |\n| Status | {status} |\n", encoding="utf-8")

    def test_next_starts_with_the_first_task(self):
        proc = self.status("next", "plan.md", "--json")
        self.assertEqual(json.loads(proc.stdout)["ready"], ["T-001"])

    def test_dependency_must_be_done(self):
        proc = self.status("check", "plan.md", "--task", "T-002")
        self.assertEqual(proc.returncode, 1)
        self.assertIn("waiting for T-001", proc.stdout)
        self.record("T-001", "needs-review")
        self.assertEqual(self.status("check", "plan.md", "--task", "T-002").returncode, 1)
        self.record("T-001", "done")
        self.assertEqual(self.status("check", "plan.md", "--task", "T-002").returncode, 0)

    def test_human_task_is_refused(self):
        proc = self.status("check", "plan.md", "--task", "T-003")
        self.assertEqual(proc.returncode, 1)
        self.assertIn("human work", proc.stdout)

    def test_waits_for_earlier_phase_and_human_task(self):
        self.record("T-001", "done")
        proc = self.status("check", "plan.md", "--task", "T-004")
        self.assertIn("waiting for phase P1", proc.stdout)
        self.assertIn("human task, ask the user", proc.stdout)
        self.record("T-002", "done")
        data = json.loads(self.status("next", "plan.md", "--json").stdout)
        self.assertEqual(data["ready"], [])
        self.assertEqual(data["human"], ["T-003"])
        self.record("T-003", "done")
        self.assertEqual(json.loads(self.status("next", "plan.md", "--json").stdout)["ready"], ["T-004"])

    def test_scope(self):
        ok = self.status("scope", "plan.md", "--task", "T-002", "--changed", "src/components/List.tsx", ".agent/build/plan/T-002.md")
        self.assertEqual(ok.returncode, 0, ok.stdout)
        out = self.status("scope", "plan.md", "--task", "T-002", "--changed", "src/other.ts")
        self.assertIn("OUTSIDE", out.stdout)

    def test_scope_blocks_deployment_and_secret_files(self):
        for name in (".github/workflows/ci.yml", "Dockerfile", "infra/main.tf", "vercel.json", ".env", ".env.production"):
            with self.subTest(name=name):
                proc = self.status("scope", "plan.md", "--task", "T-002", "--changed", name)
                self.assertEqual(proc.returncode, 1)
                self.assertIn("deployment or cloud file", proc.stdout)
        proc = self.status("scope", "plan.md", "--task", "T-002", "--changed", ".env.example")
        self.assertNotIn("deployment or cloud file", proc.stdout)


class CheckReact(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)

    def findings(self, name, code, next_app=True):
        deps = {"dependencies": {"next": "16.0.0", "react": "19.2.0"} if next_app else {"react": "19.2.0"}}
        (self.dir / "package.json").write_text(json.dumps(deps), encoding="utf-8")
        path = self.dir / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(code, encoding="utf-8")
        proc = run(SCRIPTS / "check_react.py", name, "--root", ".", cwd=self.dir)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        return proc.stdout

    def assert_flags(self, rule, name, bad, good, **kw):
        self.assertIn(rule, self.findings(name, bad, **kw), bad)
        self.assertNotIn(rule, self.findings(name, good, **kw), good)

    def test_sequential_awaits(self):
        self.assert_flags("async-parallel", "a.ts",
                          "const user = await getUser()\nconst posts = await getPosts()\n",
                          "const user = await getUser()\nconst posts = await getPosts(user.id)\n")

    def test_server_action_without_auth(self):
        self.assert_flags("server-auth-actions", "app/actions.ts",
                          "'use server'\nexport async function deleteUser(id) {\n  await db.delete(id)\n}\n",
                          "'use server'\nexport async function deleteUser(id) {\n  const session = await verifySession()\n  await db.delete(id)\n}\n")

    def test_shared_module_state_on_the_server_only(self):
        code = "let currentUser = null\nexport default async function Page() {\n  currentUser = await auth()\n}\n"
        self.assertIn("server-no-shared-module-state", self.findings("app/page.tsx", code))
        self.assertNotIn("server-no-shared-module-state", self.findings("src/lib/cache.ts", code))

    def test_ssr_false_in_server_component(self):
        code = "import dynamic from 'next/dynamic'\nconst A = dynamic(() => import('./a'), { ssr: false })\n"
        self.assertIn("bundle-defer-third-party", self.findings("app/layout.tsx", code))
        self.assertNotIn("bundle-defer-third-party", self.findings("app/a.tsx", "'use client'\n" + code))

    def test_after_with_headers_in_server_component(self):
        code = "export default async function Page() {\n  after(async () => {\n    const h = await headers()\n  })\n}\n"
        self.assertIn("server-after-nonblocking", self.findings("app/page.tsx", code))
        self.assertNotIn("server-after-nonblocking", self.findings("app/api/route.ts", code))

    def test_barrel_imports_depend_on_the_bundler(self):
        code = "import { Check } from 'lucide-react'\nimport { debounce } from 'lodash'\n"
        on_next = self.findings("src/a.tsx", code)
        self.assertIn("lodash", on_next)
        self.assertNotIn("lucide-react", on_next)
        self.assertIn("lucide-react", self.findings("src/a.tsx", code, next_app=False))

    def test_component_rules(self):
        cases = [
            ("rendering-conditional-render", "<div>{items.length && <List />}</div>\n", "<div>{items.length > 0 ? <List /> : null}</div>\n"),
            ("rerender-lazy-state-init", "const [s] = useState(buildIndex(items))\n", "const [s] = useState(() => buildIndex(items))\n"),
            ("js-tosorted-immutable", "const s = users.sort(byName)\n", "const s = users.toSorted(byName)\n"),
            ("rerender-no-inline-components", "function A() {\n  const Row = () => <li />\n  return <Row />\n}\n", "function A() {\n  const row = <li />\n  return row\n}\n"),
            ("rerender-derived-state-no-effect", "useEffect(() => {\n  setFull(a + b)\n}, [a, b])\n", "const full = a + b\n"),
            ("client-passive-event-listeners", "el.addEventListener('wheel', onWheel)\n", "el.addEventListener('wheel', onWheel, { passive: true })\n"),
            ("client-localstorage-schema", "const v = JSON.parse(localStorage.getItem('k'))\n", "try {\n  const v = JSON.parse(localStorage.getItem('k'))\n} catch {}\n"),
            ("rendering-script-defer-async", "<script src=\"/a.js\" />\n", "<script src=\"/a.js\" defer />\n"),
            ("advanced-effect-event-deps", "const onDone = useEffectEvent(cb)\nuseEffect(() => {\n  run(onDone)\n}, [id, onDone])\n",
             "const onDone = useEffectEvent(cb)\nuseEffect(() => {\n  run(onDone)\n}, [id])\n"),
        ]
        for rule, bad, good in cases:
            with self.subTest(rule=rule):
                self.assert_flags(rule, "src/c.tsx", bad, good)

    def test_allow_comment(self):
        code = "// coder-chimp: allow js-tosorted-immutable local copy made above\nconst s = copy.sort(byName)\n"
        self.assertNotIn("js-tosorted-immutable", self.findings("src/c.tsx", code))

    def test_every_rule_named_by_the_script_exists(self):
        text = (SCRIPTS / "check_react.py").read_text(encoding="utf-8")
        rules = "".join(p.read_text(encoding="utf-8") for p in REACT_RULES.glob("*.md"))
        for rule in set(__import__("re").findall(r'"((?:async|server|bundle|client|rerender|rendering|js|advanced)-[a-z-]+)"', text)):
            with self.subTest(rule=rule):
                self.assertIn(f"## `{rule}`", rules)


if __name__ == "__main__":
    unittest.main()
