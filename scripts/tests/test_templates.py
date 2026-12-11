"""The screen templates in a real project: each is added to an app built from the kit by one command, builds, and passes the
gate's check in its four states.

The test copies fixtures/kit-app, adds the four templates and the app shell with add.mjs (the skill's own copy, as ui-chimp
runs it), deals a look, gives each template a route that renders it in the AppShell with its sample for ?state=, lists the
routes in .agent/screens.json, builds the app, and runs `check_ui.mjs --gate`: the project's own files (kit files unchanged,
no raw value in a screen), then every screen in filled, empty, loading and error, on the built app.

Needs Node.js, Playwright with a Chromium, and the lab's packages (lab/node_modules); without one of them the test is skipped.

Run: python3 -m unittest scripts/tests/test_templates.py -v
"""
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / "plugin" / "skills" / "ui-chimp"
KIT_APP = Path(__file__).resolve().parent / "fixtures" / "kit-app"
PACKAGES = ROOT / "lab" / "node_modules"

# route, the template's folder, its component, its copy and samples, the props a screen passes besides, and whether it
# sits in the AppShell (the auth screens are whole pages of their own)
PRIMARY = ' primary={<Button variant="primary">New invoice</Button>}'
AREAS = " areas={AREAS}"
TEMPLATES = [
    ("overview-dashboard", "overview-dashboard", "OverviewDashboard", "overviewCopy", "overviewSamples", PRIMARY, True),
    ("list-table", "list-table", "ListTable", "listCopy", "listSamples", PRIMARY, True),
    ("record-detail", "record-detail", "RecordDetail", "recordCopy", "recordSamples", PRIMARY, True),
    ("editor-workspace", "editor-workspace", "EditorWorkspace", "editorCopy", "editorSamples", "", True),
    ("settings-general", "settings-general", "SettingsGeneral", "generalCopy", "generalSamples", AREAS, True),
    ("settings-members", "settings-members", "SettingsMembers", "membersCopy", "membersSamples", AREAS, True),
    ("settings-billing", "settings-billing", "SettingsBilling", "billingCopy", "billingSamples", AREAS, True),
    ("settings-api-keys", "settings-api-keys", "SettingsApiKeys", "apiKeysCopy", "apiKeysSamples", AREAS, True),
    ("settings-integrations", "settings-integrations", "SettingsIntegrations", "integrationsCopy", "integrationsSamples", AREAS, True),
    ("settings-notifications", "settings-notifications", "SettingsNotifications", "notificationsCopy", "notificationsSamples", AREAS, True),
    ("settings-danger-zone", "settings-danger-zone", "SettingsDangerZone", "dangerCopy", "dangerSamples", AREAS, True),
    ("sign-in", "auth", "SignIn", "signInCopy", "signInSamples", "", False),
    ("sign-up", "auth", "SignUp", "signUpCopy", "signUpSamples", "", False),
    ("reset-password", "auth", "ResetPassword", "resetCopy", "resetSamples", "", False),
    ("two-step-code", "auth", "TwoStepCode", "twoStepCopy", "twoStepSamples", "", False),
    ("onboarding", "onboarding", "Onboarding", "onboardingCopy", "onboardingSamples", "", True),
    ("create-flow", "create-flow", "CreateFlow", "createCopy", "createSamples", "", True),
    ("search", "search", "SearchResults", "searchCopy", "searchSamples", "", True),
    ("notifications", "notifications", "Notifications", "inboxCopy", "inboxSamples", "", True),
    ("first-run", "first-run", "FirstRun", "firstRunCopy", "firstRunSamples", "", True),
]

STANDALONE = """import {{ {component} }} from "../../components/screens/{folder}/{component}";
import {{ {copy}, {samples} }} from "../../components/screens/{folder}/sample";

type Props = {{ searchParams: Promise<{{ state?: string }}> }};

export default async function Page({{ searchParams }}: Props) {{
  const asked = (await searchParams).state;
  const state = asked === "empty" || asked === "loading" || asked === "error" ? {samples}[asked] : {samples}.filled;
  return <{component} copy={{{copy}}} state={{state}} />;
}}
"""

PAGE = """import {{ Button }} from "../../components/kit/basic/Button";
import {{ AppShell }} from "../../components/kit/structure/AppShell";
import {{ Sidebar }} from "../../components/kit/structure/Sidebar";
import {{ {component} }} from "../../components/screens/{folder}/{component}";
import {{ {copy}, {samples} }} from "../../components/screens/{folder}/sample";

type Props = {{ searchParams: Promise<{{ state?: string }}> }};

const AREAS = ["general", "members", "billing", "api-keys", "integrations", "notifications", "danger-zone"].map((id) => ({{ id, label: id.replace("-", " "), href: `/settings-${{id}}` }}));

export default async function Page({{ searchParams }}: Props) {{
  const asked = (await searchParams).state;
  const state = asked === "empty" || asked === "loading" || asked === "error" ? {samples}[asked] : {samples}.filled;
  return (
    <div className="h-dvh">
      <AppShell
        title="{name}"
        sidebar={{
          <Sidebar
            label="Main"
            head={{<span className="px-2 text-body font-semibold text-text">Northwind Freight</span>}}
            groups={{[{{ items: [{{ href: "/overview-dashboard", label: "Overview" }}, {{ href: "/list-table", label: "Invoices" }}, {{ href: "/record-detail", label: "Customers" }}, {{ href: "/editor-workspace", label: "Email templates" }}] }}]}}
          />
        }}
      >
        <{component} copy={{{copy}}} state={{state}}{extra} />
      </AppShell>
    </div>
  );
}}
"""


def run(*args, cwd=None):
    return subprocess.run([str(a) for a in args], cwd=cwd, capture_output=True, text=True, timeout=900)


class Templates(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if shutil.which("node") is None or not (PACKAGES / "next").is_dir() or not (PACKAGES / "echarts").is_dir():
            raise unittest.SkipTest("needs Node.js and the lab's packages (pnpm install in lab/)")
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        app = cls.app = Path(tmp.name) / "app"
        shutil.copytree(KIT_APP, app)
        (app / "node_modules").symlink_to(PACKAGES, target_is_directory=True)
        (app / ".agent").mkdir()
        names = [t[0] for t in TEMPLATES]
        folders = list(dict.fromkeys(t[1] for t in TEMPLATES))
        cls.added = run("node", SKILL / "scripts" / "add.mjs", *folders, "Button", "AppShell", "Sidebar", "ThemeSwitch", "--project", app, "--json")
        assert cls.added.returncode == 0, cls.added.stdout + cls.added.stderr
        history = Path(tmp.name) / "history.json"
        for command in (
            ("node", ROOT / "shared/kit/scripts/deal.mjs", "--kind", "finance", "--seed", "2", "--project", app, "--history", history),
            ("node", ROOT / "shared/kit/scripts/deal.mjs", "--pick", "1", "--project", app, "--history", history),
        ):
            done = run(*command)
            assert done.returncode == 0, done.stdout + done.stderr
        for name, folder, component, copy, samples, extra, shell in TEMPLATES:
            page = app / "app" / name / "page.tsx"
            page.parent.mkdir(parents=True)
            page.write_text((PAGE if shell else STANDALONE).format(name=name, folder=folder, component=component, copy=copy, samples=samples, extra=extra))
        screens = [{"name": name, "route": f"/{name}", "states": ["filled", "empty", "loading", "error"]} for name in names]
        (app / ".agent" / "screens.json").write_text(json.dumps({"screens": screens}))
        cls.built = run("npm", "run", "build", cwd=app)
        cls.checked = run("node", SKILL / "scripts" / "check_ui.mjs", "--gate", "--project", app, "--json") if cls.built.returncode == 0 else None
        if cls.checked is not None and cls.checked.returncode == 3:
            raise unittest.SkipTest(cls.checked.stderr.strip())

    def test_one_command_adds_every_template_with_its_parts(self):
        result = json.loads(self.added.stdout)
        own = [f["path"] for f in result["files"] if f.get("own")]
        for _, folder, component, *_ in TEMPLATES:
            self.assertIn(f"components/screens/{folder}/{component}.tsx", own)
        self.assertIn("components/screens/screen-state.ts", own)
        self.assertIn("@tanstack/react-table", result["install"])

    def test_the_app_builds_with_every_template(self):
        self.assertEqual(self.built.returncode, 0, self.built.stdout[-3000:] + self.built.stderr[-3000:])

    def test_every_template_passes_the_gate_in_its_four_states(self):
        self.assertIsNotNone(self.checked, "the app did not build")
        report = self.checked.stdout + self.checked.stderr
        self.assertEqual(self.checked.returncode, 0, report[-4000:])
        result = json.loads(self.checked.stdout)
        fails = [f for f in result.get("faults", []) if f.get("level") == "FAIL"]
        self.assertEqual(fails, [])


if __name__ == "__main__":
    unittest.main()
