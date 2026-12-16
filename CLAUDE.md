# ai-toolkit

[DEVELOP.md](DEVELOP.md) describes the layout and the checks.

## Shared files

Many files under `plugin/skills/` are copies of files in `shared/`. `SETS` and
`SKILLS` in `scripts/sync_shared.py` list which files each skill gets.

*   Never edit a copy. Edit the original in `shared/`.
*   After any change in `shared/`, run `python3 scripts/sync_shared.py`, then
    `python3 scripts/sync_shared.py --check`.
*   Commit the originals and their copies together. The pre-commit hook in
    `.githooks/` blocks a commit when they differ.
*   If a copy was already edited by hand, move the change into `shared/` before
    you run the sync, because the sync overwrites it.
