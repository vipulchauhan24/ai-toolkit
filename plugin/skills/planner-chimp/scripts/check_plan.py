#!/usr/bin/env python3
"""Check a screen map or a build plan, and work out the order the plan's tasks can run in.

Usage:
    python3 check_plan.py --screen-map <screen-map.md> [--spec <spec.md>]          the screen map alone
    python3 check_plan.py <plan.md> [--map <screen-map.md>] [--spec <spec.md>] [--write-order]

A screen map names each screen of the application: a kebab-case name, its route, the one question it answers, its kind, whether
it sits in the app shell, and the states it draws. With --spec, every screen in the spec's "Screens" table is in the map or under
"Left out" with a reason. The plan's map is screen-map.md beside the plan unless --map says otherwise.

Checks (errors fail the run, warnings do not):
    - every section is there, and no <placeholder> or HTML comment is left
    - phase and task IDs are unique, and every dependency exists, points backwards and has no loop
    - every phase has a done condition and at least one task
    - every screen of the map has one screen task ("Screen: <name>"), which comes after the task that writes its data
      contract (lib/contracts/<name>.ts); a wire-up task that names it comes after its screen task
    - deployment and cloud work is owned by a human, never by the agent
    - every human task has its own steps under "Human steps"
    - every requirement (from --spec, else from the plan) has a task or a row in "Not planned",
      and no "must" requirement is left unplanned

--write-order rewrites the "Run order" section. With "| Parallel | yes |" in the header, agent
tasks share a wave only when they are in the same phase, none depends on another, their "Touches"
paths do not overlap, and none touches a shared file (package manifests, lockfiles, root config,
migrations). With "| Parallel | no |", each wave has one agent task.

Standard library only. Python 3.8 or newer.
Exit 0: no errors. Exit 1: errors found. Exit 2: bad arguments or unreadable file.
"""
import argparse
import re
import sys
from pathlib import Path

SECTIONS = ("summary", "decisions", "phases", "tasks", "human steps", "not planned",
            "not deployment work", "open questions", "run order")
TASK_COLUMNS = ("id", "task", "type", "owner", "depends on", "touches", "done when", "requirements")
TYPES = ("setup", "contract", "screen", "logic", "wire-up", "deploy", "cloud")
MAP_COLUMNS = ("screen", "route", "one question", "kind", "shell", "states", "cases")
PRODUCT_KINDS = ("finance", "wallet", "commerce", "analytics", "devtools", "builder", "creator", "smb-admin", "workspace",
                 "community", "support", "markets", "report")
# the screen kinds the look's dealer lays out, then the ones it does not
SCREEN_KINDS = ("overview", "analytics", "list", "detail", "settings", "wallet", "builder", "inbox", "home", "report",
                "auth", "onboarding", "search")
STATES = ("empty", "loading", "error", "filled")
# the kit's screen templates, by the name its copier takes; the sign-in ones are whole pages outside the app shell
AUTH_TEMPLATES = ("sign-in", "sign-up", "reset-password", "two-step-code")
TEMPLATES = ("overview-dashboard", "list-table", "record-detail", "editor-workspace", "settings-general",
             "settings-members", "settings-billing", "settings-api-keys", "settings-integrations",
             "settings-notifications", "settings-danger-zone", "onboarding", "create-flow", "search", "notifications",
             "first-run") + AUTH_TEMPLATES
HUMAN_TYPES = ("deploy", "cloud")
OWNERS = ("agent", "human")

HEADING_RE = re.compile(r"^(#{1,6})\s+(.*?)\s*$")
TASK_ID_RE = re.compile(r"^T-\d+$")
PHASE_ID_RE = re.compile(r"^P\d+$")
REQ_RE = re.compile(r"\b(?:NFR|FR)-\d+\b")
PLACEHOLDER_RE = re.compile(r"<(?!br\s*/?>)[A-Za-z\"][^<>\n]*>")

# Files that cause merge conflicts when two branches change them.
SHARED_RE = re.compile(
    r"(^|/)(package\.json|package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|"
    r"yarn\.lock|bun\.lockb?|requirements[^/]*\.txt|pyproject\.toml|poetry\.lock|uv\.lock|Pipfile(\.lock)?|"
    r"go\.(mod|sum)|Cargo\.(toml|lock)|Gemfile(\.lock)?|composer\.(json|lock)|tsconfig[^/]*\.json|"
    r"(next|vite|tailwind|postcss|eslint|jest|vitest|drizzle|webpack|babel)\.config\.[a-z]+|\.eslintrc[^/]*|"
    r"\.env\.example|schema\.prisma|migrations?)(/|$)",
    re.I,
)

# Words that mark work on an environment, a cloud account or a release.
INFRA_RE = re.compile(
    r"\b(?:deploy(?:s|ed|ing|ment|ments)?|provision(?:s|ed|ing)?|terraform|pulumi|cloudformation|"
    r"ansible|helm|kubernetes|k8s|kubectl|aws|azure|gcp|google cloud|vercel|netlify|heroku|"
    r"cloudflare|fly\.io|firebase|supabase project|s3|ec2|aws lambda|cloud run|cdn|dns|"
    r"domain name|custom domain|(?:ssl|tls) certificates?|hosting|production|staging|ci/cd|"
    r"github actions|gitlab ci|ci (?:workflow|pipeline|config)|set(?:s|ting)? up ci|(?:release|deploy|deployment) pipeline|dockerfile|"
    r"container registry|load balancer|vpc|iam|(?:storage|s3) buckets?|secrets? manager|"
    r"publish(?:es|ed|ing)? (?:it |the \w+ )?to|app store|play store)\b|\.github/workflows|\.tf\b",
    re.I,
)


def read(path):
    try:
        return Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        print(f"ERROR: cannot read {path}: {exc}")
        sys.exit(2)


def parse_sections(text):
    """Return a list of dicts: level, title, line, body (list of (line_no, text))."""
    sections, current, fenced = [], None, False
    for no, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith(("```", "~~~")):
            fenced = not fenced
        m = None if fenced else HEADING_RE.match(line)
        if m:
            current = {"level": len(m.group(1)), "title": m.group(2), "line": no, "body": []}
            sections.append(current)
        elif current is not None:
            current["body"].append((no, line))
    return sections


def cells(line):
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def table(section):
    """Return the rows of every table in a section as dicts keyed by lower-case header."""
    rows, header = [], None
    for no, line in section["body"] if section else []:
        if not line.strip().startswith("|"):
            header = None
            continue
        c = cells(line)
        if header is None:
            header = [x.lower() for x in c]
        elif not all(re.fullmatch(r":?-{2,}:?", x) for x in c if x):
            row = dict(zip(header, c))
            row["_line"], row["_cells"], row["_header"] = no, len(c), header
            rows.append(row)
    return rows


def split_list(value):
    return [x.strip().strip("`") for x in value.split(",") if x.strip().strip("`") not in ("", "-")]


def section_named(sections, name, level=2):
    return next((s for s in sections if s["level"] == level and s["title"].lower() == name), None)


def children(sections, parent):
    """The headings nested under a section."""
    if parent is None:
        return []
    out = []
    for s in sections[sections.index(parent) + 1:]:
        if s["level"] <= parent["level"]:
            break
        out.append(s)
    return out


def requirements_in(sections):
    """Map requirement ID to priority, from any table whose first column holds FR or NFR IDs."""
    found = {}
    for s in sections:
        for row in table(s):
            first = row.get("id", "")
            if not REQ_RE.fullmatch(first):
                continue
            if any(str(v).lower().startswith("not applicable") for k, v in row.items() if k in ("requirement", "target and load")):
                continue
            found[first] = row.get("priority", "").lower()
    return found


def overlap(a, b):
    def clean(p):
        p = re.sub(r"\s*\(new\)$", "", p.strip())
        p = re.sub(r"/?\*.*$", "", p)
        p = p[2:] if p.startswith("./") else p.rstrip("/")
        return "" if p == "." else p

    for x in map(clean, a):
        for y in map(clean, b):
            if x == "" or y == "" or x == y or x.startswith(y + "/") or y.startswith(x + "/"):
                return True
    return False


def shared(touches):
    return any(SHARED_RE.search(re.sub(r"\s*\(new\)$", "", t.strip())) for t in touches)


def run_order(phases, tasks, parallel=True):
    """Return rows (wave, phase, agent task IDs, human task IDs)."""
    rows, done, wave = [], set(), 0
    for phase in phases:
        left = [t for t in tasks.values() if t["phase"] == phase]
        while left:
            ready = [t for t in left if all(d in done for d in t["deps"])]
            if not ready:
                break
            picked, paths, solo = [], [], False
            for t in ready:
                if t["owner"] == "agent":
                    alone = not parallel or shared(t["touches"])
                    if paths and (solo or alone or overlap(paths, t["touches"])):
                        continue
                    paths += t["touches"] or [""]
                    solo = alone
                picked.append(t)
            wave += 1
            agent = ", ".join(t["id"] for t in picked if t["owner"] == "agent") or "-"
            human = ", ".join(t["id"] for t in picked if t["owner"] == "human") or "-"
            rows.append((wave, phase, agent, human))
            done.update(t["id"] for t in picked)
            left = [t for t in left if t not in picked]
    return rows


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def check_map(path, spec_path=None):
    """Return (screen names in order, errors, warnings) for a screen map."""
    text = read(path)
    sections = parse_sections(text)
    errors, warnings, screens = [], [], {}
    err = lambda no, msg: errors.append(f"ERROR {Path(path).name} line {no}: {msg}")
    warn = lambda no, msg: warnings.append(f"WARN  {Path(path).name} line {no}: {msg}")
    for no, line in enumerate(text.splitlines(), 1):
        m = PLACEHOLDER_RE.search(re.sub(r"`[^`]*`", "", line))
        if m:
            err(no, f"placeholder left: {m.group(0)[:60]}")
    km = re.search(r"^\|\s*Product kind\s*\|\s*([^|]*?)\s*\|", text, re.M | re.I)
    if not km or km.group(1) not in PRODUCT_KINDS:
        errors.append(f"ERROR {Path(path).name}: the header needs '| Product kind | <kind> |', one of {', '.join(PRODUCT_KINDS)}")
    routes = {}
    for row in table(section_named(sections, "screens")):
        no = row["_line"]
        missing = [c for c in MAP_COLUMNS if c not in row["_header"]]
        if missing:
            err(no, f"screen table lacks columns: {', '.join(missing)}")
            break
        name, route = row["screen"].strip("`"), row["route"].strip("`")
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
            err(no, f"screen name {name!r} must be kebab-case: it names the screen's files")
        if name in screens:
            err(no, f"screen {name} is listed twice")
        screens[name] = no
        if not route.startswith("/"):
            err(no, f"{name}: the route starts with /")
        elif route in routes:
            err(no, f"{name}: route {route} is already used by {routes[route]}")
        routes.setdefault(route, name)
        question = row["one question"]
        if not question.endswith("?") or question.count("?") != 1:
            err(no, f"{name}: 'One question' is exactly one question, ending in ?")
        if row["kind"] not in SCREEN_KINDS:
            err(no, f"{name}: kind {row['kind']!r} is not one of {', '.join(SCREEN_KINDS)}")
        if row["shell"] not in ("app", "none"):
            err(no, f"{name}: shell is app or none")
        template = row.get("template", "-").strip("`")
        if template != "-":
            if template not in TEMPLATES:
                err(no, f"{name}: template {template!r} is not one of {', '.join(TEMPLATES)}, or -")
            elif row["shell"] != ("none" if template in AUTH_TEMPLATES else "app"):
                err(no, f"{name}: the {template} template has shell {'none' if template in AUTH_TEMPLATES else 'app'}")
        if "template" not in row["_header"] and not any("Template column" in w for w in warnings):
            warn(no, "the screen table has no Template column: add it, with - for a screen built from parts")
        states = split_list(row["states"])
        if "filled" not in states or any(x not in STATES for x in states):
            err(no, f"{name}: states are from {', '.join(STATES)}, and always include filled")
        elif row["kind"] in ("overview", "analytics", "list", "detail", "inbox", "report", "search") and len(set(states)) < 4:
            warn(no, f"{name}: a screen that loads data has all four states")
    if not screens:
        errors.append(f"ERROR {Path(path).name}: no screen found under '## Screens'")
    if spec_path:
        spec = parse_sections(read(spec_path))
        listed = next((s for s in spec if s["level"] == 2 and re.sub(r"^[\d.]+\s*", "", s["title"]).lower() == "screens"), None)
        wanted = [r.get("screen", "") for r in table(listed)]
        left = {slug(r.get("spec screen", "")): r.get("reason", "").strip(" -") for r in table(section_named(sections, "left out"))}
        for original in wanted:
            key = slug(original)
            if key not in screens and not left.get(key):
                errors.append(f"ERROR {Path(path).name}: the spec's screen {original!r} is not in the map and not under 'Left out' with a reason")
        for name, no in screens.items():
            if wanted and name not in map(slug, wanted):
                warn(no, f"{name} is not a screen of the spec: name it as the spec does, or add it to the spec")
    return list(screens), errors, warnings


def needs(tid, tasks):
    """Every task that must be done before tid, directly or through others."""
    seen, todo = set(), list(tasks[tid]["deps"])
    while todo:
        d = todo.pop()
        if d in tasks and d not in seen:
            seen.add(d)
            todo += tasks[d]["deps"]
    return seen


def screen_rules(screens, tasks, err, warn):
    """The order every screen is built in: contract, screen on sample data, wire-up."""
    clean = lambda p: re.sub(r"\s*\(new\)$", "", p.strip())
    built = {}
    for tid, t in tasks.items():
        if t["type"] != "screen":
            continue
        m = re.match(r"Screen:\s*`?([a-z0-9-]+)`?", t["task"])
        if not m or m.group(1) not in screens:
            err(t["line"], f"{tid}: a screen task reads 'Screen: <name>' with a name from the screen map")
        elif m.group(1) in built:
            err(t["line"], f"{tid}: screen {m.group(1)} already has a task, {built[m.group(1)]}: one task builds a whole screen")
        else:
            built[m.group(1)] = tid
    out = []
    for name in screens:
        tid = built.get(name)
        if not tid:
            out.append(f"ERROR: screen {name} has no screen task")
            continue
        contracts = [c for c, t in tasks.items() if t["type"] == "contract"
                     and any(clean(p).endswith(f"contracts/{name}.ts") for p in t["touches"])]
        if not contracts:
            out.append(f"ERROR: screen {name} has no contract task that touches lib/contracts/{name}.ts")
        elif not needs(tid, tasks) & set(contracts):
            err(tasks[tid]["line"], f"{tid}: must depend on {contracts[0]}, which writes the screen's data contract")
        wired = [w for w, t in tasks.items() if t["type"] == "wire-up" and re.search(rf"(?<![\w-]){name}(?![\w-])", t["task"])]
        if not wired:
            warn(tasks[tid]["line"], f"{tid}: no wire-up task names {name}: it stays on sample data")
        for w in wired:
            if tid not in needs(w, tasks):
                err(tasks[w]["line"], f"{w}: wires {name}, so it must depend on {tid}")
    return out


def write_order(path, text, rows, parallel, branch):
    lines = text.splitlines()
    start = next(i for i, l in enumerate(lines) if re.fullmatch(r"##\s+Run order\s*", l, re.I))
    end = next((i for i in range(start + 1, len(lines)) if re.match(r"#{1,2}\s", lines[i])), len(lines))
    if parallel:
        intro = [
            "Waves run top to bottom. Each agent task runs on its own branch, made from",
            f"`{branch}`, and agent tasks in one wave run at the same time. Merge every",
            f"branch of a wave into `{branch}`, and update your local `{branch}`, before the",
            "next wave starts. A wave with a human task is finished only when the human",
            "says so.",
        ]
    else:
        intro = [
            "Waves run top to bottom, one agent task at a time in the working folder. A",
            "wave with a human task is finished only when the human says so.",
        ]
    block = [""] + intro + [
        "",
        "| Wave | Phase | Agent tasks | Human tasks |",
        "| ---- | ----- | ----------- | ----------- |",
    ] + [f"| {w} | {p} | {a} | {h} |" for w, p, a, h in rows]
    if end < len(lines):
        block.append("")
    lines[start + 1:end] = block
    Path(path).write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser(description="Check a project plan.")
    ap.add_argument("plan", nargs="?")
    ap.add_argument("--screen-map", help="check this screen map alone")
    ap.add_argument("--map", help="the plan's screen map (default: screen-map.md beside the plan)")
    ap.add_argument("--spec", help="the spec the map or plan was made from")
    ap.add_argument("--write-order", action="store_true", help="rewrite the Run order section")
    args = ap.parse_args()

    if args.screen_map:
        names, errors, warnings = check_map(args.screen_map, args.spec)
        for line in errors + warnings:
            print(line)
        print(f"SUMMARY: {len(errors)} errors, {len(warnings)} warnings | {len(names)} screens")
        if errors:
            sys.exit(1)
        print("OK: screen map passes all checks")
        return
    if not args.plan:
        ap.error("give a plan, or --screen-map <file>")

    text = read(args.plan)
    sections = parse_sections(text)
    errors, warnings = [], []
    err = lambda no, msg: errors.append(f"ERROR line {no}: {msg}")
    warn = lambda no, msg: warnings.append(f"WARN  line {no}: {msg}")

    for name in SECTIONS:
        if not section_named(sections, name):
            errors.append(f"ERROR: missing section: ## {name.capitalize()}")

    order_heading = section_named(sections, "run order")
    for no, line in enumerate(text.splitlines(), 1):
        if order_heading and no > order_heading["line"]:
            break
        plain = re.sub(r"`[^`]*`", "", line)
        if "<!--" in plain:
            err(no, "HTML comment left in the plan")
        m = PLACEHOLDER_RE.search(plain)
        if m:
            err(no, f"placeholder left: {m.group(0)[:60]}")

    # Phases
    phases = {}
    for row in table(section_named(sections, "phases")):
        pid = row.get("phase", "")
        if not PHASE_ID_RE.match(pid):
            err(row["_line"], f"phase ID must look like P1, found {pid!r}")
            continue
        if pid in phases:
            err(row["_line"], f"duplicate phase {pid}")
        for dep in split_list(row.get("depends on", "")):
            if dep not in phases:
                err(row["_line"], f"{pid}: depends on {dep}, which is not an earlier phase")
        if not row.get("done when", "").strip(" -"):
            err(row["_line"], f"{pid}: 'Done when' is empty")
        phases[pid] = row["_line"]
    if not phases:
        errors.append("ERROR: no phases found")

    # Tasks
    tasks = {}
    for sub in children(sections, section_named(sections, "tasks")):
        m = re.match(r"(P\d+)\b", sub["title"])
        if not m or m.group(1) not in phases:
            err(sub["line"], f"task heading must start with a phase ID from the Phases table: {sub['title']}")
            continue
        for row in table(sub):
            no = row["_line"]
            missing = [c for c in TASK_COLUMNS if c not in row["_header"]]
            if missing:
                err(no, f"task table lacks columns: {', '.join(missing)}")
                break
            tid = row["id"]
            if row["_cells"] != len(row["_header"]):
                err(no, f"{tid}: row has {row['_cells']} columns, expected {len(row['_header'])}")
                continue
            if not TASK_ID_RE.match(tid):
                err(no, f"task ID must look like T-001, found {tid!r}")
                continue
            if tid in tasks:
                err(no, f"duplicate task {tid}")
                continue
            tasks[tid] = {
                "id": tid, "line": no, "phase": m.group(1), "task": row["task"],
                "type": row["type"].lower(), "owner": row["owner"].lower(),
                "deps": split_list(row["depends on"]), "touches": split_list(row["touches"]),
                "done": row["done when"], "reqs": REQ_RE.findall(row["requirements"]),
            }

    phase_order = list(phases)
    for pid, no in phases.items():
        if not any(t["phase"] == pid for t in tasks.values()):
            err(no, f"{pid}: has no tasks")

    exempt = {r.get("task", ""): r.get("reason", "") for r in table(section_named(sections, "not deployment work"))}
    steps = {}
    for sub in children(sections, section_named(sections, "human steps")):
        m = re.match(r"(T-\d+)\b", sub["title"])
        if m:
            steps[m.group(1)] = sub

    for tid, t in tasks.items():
        no = t["line"]
        if t["type"] not in TYPES:
            err(no, f"{tid}: type must be one of {', '.join(TYPES)}")
        if t["owner"] not in OWNERS:
            err(no, f"{tid}: owner must be agent or human")
        if not t["done"].strip(" -"):
            err(no, f"{tid}: 'Done when' is empty")
        elif re.fullmatch(r"(?:it )?(?:works|is done|done|complete[d]?|finished|implemented)\.?", t["done"].strip(), re.I):
            warn(no, f"{tid}: 'Done when' names nothing to check")
        if t["owner"] == "agent" and not t["touches"]:
            err(no, f"{tid}: an agent task must name the files or folders it touches")
        for dep in t["deps"]:
            if dep not in tasks:
                err(no, f"{tid}: depends on {dep}, which is not a task")
            elif t["phase"] in phase_order and tasks[dep]["phase"] in phase_order:
                if phase_order.index(tasks[dep]["phase"]) > phase_order.index(t["phase"]):
                    err(no, f"{tid}: depends on {dep}, which is in a later phase")

        # Deployment and cloud work belongs to a human.
        if t["owner"] != "human":
            if t["type"] in HUMAN_TYPES:
                err(no, f"{tid}: {t['type']} work must have Owner human")
            else:
                hit = INFRA_RE.search(" ".join([t["task"], t["done"], ", ".join(t["touches"])]))
                if hit and exempt.get(tid, "").strip(" -"):
                    warn(no, f"{tid}: mentions {hit.group(0)!r} but is listed as not deployment work; tell the user")
                elif hit:
                    err(no, f"{tid}: mentions {hit.group(0)!r}. Deployment and cloud work must have Owner human")
        elif tid not in steps:
            err(no, f"{tid}: a human task needs a '### {tid}: ...' subsection under Human steps")
        else:
            body = "\n".join(l for _, l in steps[tid]["body"])
            for label in ("Why", "Steps", "Give back", "Check"):
                if not re.search(rf"^\s*[-*]\s+{label}:", body, re.M):
                    err(steps[tid]["line"], f"{tid}: human steps lack a '{label}:' line")

    for tid, sub in steps.items():
        if tid not in tasks or tasks[tid]["owner"] != "human":
            err(sub["line"], f"{tid}: has human steps but is not a human task")

    map_path = Path(args.map) if args.map else Path(args.plan).parent / "screen-map.md"
    screens = []
    if not map_path.is_file():
        errors.append(f"ERROR: no screen map at {map_path}: the screen map is written before the plan")
    else:
        screens, map_errors, map_warnings = check_map(map_path, args.spec)
        errors += map_errors
        warnings += map_warnings
        errors += screen_rules(screens, tasks, err, warn)

    # Requirement coverage
    plan_reqs = requirements_in([s for s in [section_named(sections, "requirements")] if s])
    required = requirements_in(parse_sections(read(args.spec))) if args.spec else {}
    if not required:
        required = plan_reqs
    if not required:
        errors.append("ERROR: no requirement IDs found: give --spec, or add a Requirements table to the plan")
    covered = {r for t in tasks.values() for r in t["reqs"]}
    skipped = {}
    for row in table(section_named(sections, "not planned")):
        for r in REQ_RE.findall(row.get("requirement", "")):
            skipped[r] = row["_line"]
            if not row.get("reason", "").strip(" -"):
                err(row["_line"], f"{r}: 'Not planned' needs a reason")
    for r, priority in required.items():
        if r not in covered and r not in skipped:
            errors.append(f"ERROR: {r} has no task and no row under Not planned")
        if r in skipped and priority == "must":
            err(skipped[r], f"{r} is a must requirement and cannot be left unplanned")
    for r in sorted(covered - set(required)):
        if required:
            errors.append(f"ERROR: {r} is used by a task but is not a requirement in the source")

    # Dependency loops, and the order tasks can run in
    head = "\n".join(text.splitlines()[:40])
    pm = re.search(r"^\|\s*Parallel\s*\|\s*([^|]*?)\s*\|", head, re.M | re.I)
    bm = re.search(r"^\|\s*Default branch\s*\|\s*([^|]*?)\s*\|", head, re.M | re.I)
    parallel = bool(pm) and pm.group(1).lower().startswith("yes")
    branch = bm.group(1).strip("` ") if bm else ""
    if not pm or not re.match(r"(yes|no)\b", pm.group(1), re.I):
        errors.append("ERROR: the header needs a '| Parallel | yes |' or '| Parallel | no |' row")
    if parallel and (not branch or branch.lower().startswith("none")):
        errors.append("ERROR: Parallel is yes, so the header needs '| Default branch | <name> |'")
    rows = run_order(phase_order, tasks, parallel)
    placed = {i.strip() for _, _, a, h in rows for i in (a + "," + h).split(",")}
    stuck = [t for t in tasks if t not in placed and tasks[t]["phase"] in phases]
    if stuck:
        errors.append(f"ERROR: these tasks can never start (dependency loop or missing task): {', '.join(stuck)}")

    if not errors and args.write_order:
        write_order(args.plan, text, rows, parallel, branch)
    elif not errors:
        body = "\n".join(l for _, l in order_heading["body"])
        written = [tuple(cells(l)) for l in body.splitlines() if re.match(r"\|\s*\d", l.strip())]
        if written != [tuple(map(str, r)) for r in rows]:
            errors.append("ERROR: Run order is missing or out of date: run again with --write-order")

    for line in errors + warnings:
        print(line)
    human = sum(1 for t in tasks.values() if t["owner"] == "human")
    print(
        f"SUMMARY: {len(errors)} errors, {len(warnings)} warnings | {len(phases)} phases, "
        f"{len(tasks)} tasks ({len(tasks) - human} agent, {human} human), "
        f"{len(screens)} screens, {len(required)} requirements, {len(skipped)} not planned, {len(rows)} waves"
    )
    if errors:
        sys.exit(1)
    print("OK: plan passes all checks")


if __name__ == "__main__":
    main()
