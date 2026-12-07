# DevDesk account app

This is the account-backed version of the DevDesk classroom demo. Registration, sign-in, account-owned investigation history, sign-out, display-name updates, and password updates are real. The VM-style workspace, chat commands, service panels, firewall, and fixes are clearly labeled simulations. No AI model, API key, or VM is required. The four stack screens surround the central chat on desktop.

## Run locally

Requirements: Git and Python 3.11 or later.

```sh
git clone https://github.com/JoshMathai/The-Career-Engineered-Portfolio.git
cd The-Career-Engineered-Portfolio
python3 -m venv .devdesk-venv
source .devdesk-venv/bin/activate
python -m pip install -r devdesk/server/requirements-dev.txt
python devdesk/server/app.py
```

Open **http://127.0.0.1:5057/**. Keep the terminal running. Stop it with Ctrl+C. On Windows, activate with `.devdesk-venv\Scripts\activate` and use `python` where needed.

Create a test account, sign in, and save a named investigation. Sign out, sign back in with the same account, and reopen the same record. Use a second test account to check that its history starts empty.

The default SQLite database and stable local session key live in `~/.devdesk-data/`, outside the repository. Restarting the server keeps account history. A different installation or data directory has separate accounts. Set `DEVDESK_DATA_DIR` to use another directory. Do not delete that directory if you want to retain your test accounts and notes. The app does not send email, verify email ownership, or offer password recovery.

## Checks

From the repository root:

```sh
python -m pytest devdesk/server/tests -q
node --check devdesk/app.js
node --test devdesk/tests/demo.test.cjs
python scripts/build_portfolio.py --check
python scripts/check_portfolio.py
python scripts/check_site.py
```

[GitHub Actions CI](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/workflows/devdesk-checks.yml) runs these on pushes to main and pull requests. The test suite exercises real CSRF checks, account authentication and updates, ownership separation, sign-out/sign-in persistence, app-restart persistence, stale-save rejection, validation, password hashing, session invalidation after password changes, HTML escaping, and static-asset boundaries. These are sampled checks, not a security audit.

## Design choice

A small functional **Strategy** selects browser-local persistence for the static demo or account-backed HTTP persistence for the server app. The investigation workflow calls the same `persist()` boundary. It keeps the interface shared without pretending that localStorage provides account privacy. The server always derives record ownership from the signed-in session; it never trusts a submitted owner ID. A version check rejects stale-tab saves rather than silently overwriting newer account history.

## Deployment boundary

GitHub Pages serves the static demo and documentation. It cannot run this Python app. The local account app must run on the reviewer's computer or on a Python host with durable storage.

For a Python host, configure a stable `SECRET_KEY`, `APP_ENV=production`, and `DEVDESK_DATA_DIR` on a durable volume. Install `devdesk/server/requirements.txt` and run:

```sh
gunicorn --chdir devdesk/server --bind 0.0.0.0:$PORT 'app:create_app()'
```

Use HTTPS. No hosting resources, paid plan, or external database have been provisioned. Do not describe a deployment with ephemeral SQLite storage as durable history. If using Render, [persistent disks require a paid service](https://render.com/docs/disks). Review hosting costs and storage before creating resources.

## VM demo commands

Ask in the central chat. The command interpreter changes a bounded JavaScript
state object; it never opens a shell, runs SQL, calls an AI model, or changes a
host firewall. Unsupported requests get an honest “not implemented” response.

- `Why is this failing?` explains the current visible failure.
- `Fix the bug` updates the sample route/query and frontend result.
- `Protect the database` allows FE → BE and BE → DB, and blocks FE → DB.
- `Stop the backend` / `Restart the backend` changes the service and request state.
- `Block backend to database` / `Connect backend to database` breaks/restores the link.
- `Add a task called "Class demo"` adds a row in the mock database.
- `Change the title to "Josh’s app"` changes the frontend preview.
- `Run checks` reports the request and direct-database-access results honestly.

Save captures chat, tasks, title, service state, firewall rules, and bounded logs.
The account app stores that snapshot under the signed-in owner in SQLite; the
public sample uses browser storage. Old investigations still reopen. Reset lab
starts fresh without deleting saved investigations. A real VM or model integration
is future work, separate from this simulated interface.

## Partner task

1. Run the app, register, and sign in.
2. Choose the task-list incident, ask why it fails, preview and simulate the fix.
3. Save a named investigation with a note.
4. Sign out, sign back in, and find that same investigation.
5. Update your display name with your current password and check that history is retained. Use a second account to confirm separate history.
6. Report the first observed obstacle in a creative-project GitHub issue. After an accepted change, the same reviewer repeats the affected task and records the actual outcome.

Do not put passwords, private project logs, personal career reflection, or sensitive data in public issues. Keep the full reflection in Canvas.

## AI contribution and verification

Josh chose the project direction and scope. AI assisted the interface, simulated scenarios, account implementation, tests, and documentation under JoshMathai’s direction. Tests and browser observations are recorded separately from real peer review. Simulated assistant outputs are not live model results. Peer feedback, an observation-driven improvement, and the same reviewer's retry must be supplied by a real classmate.
