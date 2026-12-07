# The-Career-Engineered-Portfolio
Project Title: Josh Mathai IT/cybersecurity Portfolio

Live Link: (https://joshmathai.github.io/The-Career-Engineered-Portfolio/)


The Orchestration Log: The AI initially suggested adding a full framework/backend, which was unnecessary for a GitHub Pages deployment. I corrected the plan by switching to a lightweight static site (HTML/CSS) to keep hosting simple, fast, and secure while still meeting the assignment’s CTA and professionalism requirements.


<a id="improve-and-hand-off"></a>
## Improve and Hand Off

Updated December 6, 2026 · IS218–003 · Due Sunday, December 6, 2026, 11:59 p.m. Eastern. Use the same links for the final demo on December 7 or 10.

**Direct submission destination:** [Improve and Hand Off](https://joshmathai.github.io/The-Career-Engineered-Portfolio/#improve-and-hand-off). Publication verification is recorded below; the intended URL alone does not establish deployment.

### Completed preparation

- Kept the supplied résumé PDF, owner-supplied GitHub and LinkedIn profiles, project links, and repository links in both shared-template layouts.
- Added an anchored handoff section containing the portfolio, repository, [actual local checks](portfolio/check-results.txt), check source, review task, and explicit issue/change/retry placeholders.
- Featured the individual museum case study and retained the same team case study at `#group-project`. Josh deferred the team update on December 4; the completed Bench & Bolt contribution is now linked in the personal article below.
- Paused Coin Dash at Josh’s request. Removed its featured case study and active-project navigation; preserved its historical research. DevDesk is now the replacement topic; see the current creative-project record below.
- Updated the existing [review issue template](.github/ISSUE_TEMPLATE/portfolio-review.md) to collect a real task, observation, useful change and reason, verification, and same-reviewer retry. No issue or peer feedback was fabricated.
- Retained black styling and white actions, added the review layout, and made generation replace output files atomically after an interrupted file overwrite.

### Review task and completion evidence

Start on the portfolio home page. Find the individual museum project, explain Josh’s role, and open the exhibit and its repository. Then find the résumé, GitHub, LinkedIn, and contact. Report missing evidence rather than guessing. Watch without coaching, then swap roles. This task can run now, independently of the deferred team update. After team evidence is added, use a separate task to find Josh’s specific team contribution and its code link.

1. The classmate [opens a review issue](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/new?template=portfolio-review.md) with the task, device/browser, specific obstacle, and expected result.
2. Josh chooses a useful change based on the observation, explains why, and links the actual change and check in that same issue.
3. The same classmate retries the same task. Record the actual outcome and next step before closing a successful review.
4. Replace the pending entries in the public handoff section with that real issue and its change/check links. Add current team evidence to the same case study as the team finishes.

**Real review status:** [issue #1 from jmb26243](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/1) received December 5: the museum README needs a clearly labeled role section. Implemented the requested role-clarity improvement: [museum commit be3e521](https://github.com/JoshMathai/Final-Batman-Museum-Site/commit/be3e521) adds [My Role](https://github.com/JoshMathai/Final-Batman-Museum-Site/blob/main/README.md#my-role) near the top, distinguishing design/revision decisions from AI assistance. Both portfolio layouts now link directly to that section. Verified the public README contains the heading and source link; the same reviewer’s [actual successful retry](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/1#issuecomment-7468981331) confirms the role is clear and easy to read. They closed the issue. Preparation and AI-operated checks remain separate from that human retry.

### What I can explain

The site uses HTML/CSS and GitHub Pages. Both layouts come from one content template; the generator hashes the stylesheet to refresh updated CSS. Structural checks compare the main text/links and resolve local assets and fragments. These checks support reliable navigation but do not establish reader understanding. The current review task tests whether a reader can find the individual work, understand my role, and reach the professional materials. A later team task can test whether a reader can distinguish my contribution from the rest of the team’s work.

### Validation and limits

Shared-template, portfolio-content/evidence links, and local-target checks passed on December 4; see [recorded output](portfolio/check-results.txt). Museum live-site and repository HTTP requests returned 200 on December 4; this checks reachability only. LinkedIn content has not been independently verified. Local browser checks on December 4: the direct handoff URL focused its section; Enter on the handoff navigation and Back to top focused the expected section and heading. The main layout fit 1280px and 390px viewports; the alternate layout fit 390px. The handoff changed from two columns to one at phone width. These are sampled AI-operated checks, not a full accessibility audit. Publication observed December 4: the canonical home page and both presentation pages, stylesheet, check output, and résumé returned successfully and matched the local files byte-for-byte. [Checkpoint implementation](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/28f916c) · [independent reviewer-task revision](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/2d99ce1) · [successful Pages deployment](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/47419893520). The canonical home contains the `improve-and-hand-off` section target. The team contribution and successful portfolio retry are now linked above. Historical checks retain their original dates; December 7 checks are in the check record. Keep the full career reflection and private career details in Canvas.


## CrowdMeter — portfolio display

Added [CrowdMeter to Work](https://joshmathai.github.io/The-Career-Engineered-Portfolio/#crowdmeter)
in both shared-template portfolio layouts. Josh describes the application as a
three-VM project with separate frontend, backend, and database layers. The source
at revision `85bda2e` confirms Node.js frontend proxying, an Express API, MongoDB
accounts/sessions, and sample facility crowd labels. The card distinguishes the
prototype and wider campus-facility direction from an official NJIT service.

Only portfolio files are changed. The [CrowdMeter repository](https://github.com/JoshMathai/crowdmeter)
was read for evidence and was not edited, deployed, or run. No public app URL was
supplied; the card links the repository and inspected source instead.

## Portfolio — personal final article

- [Read the portfolio project article](portfolio/project.html): audience, IT Support
  responsibility from an original employer posting, layout choice, project and
  professional links, real issue/change/retry, and presentation answers.
- [Issue #1's actual retry](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/1#issuecomment-7468981331)
  by jmb26243 confirms the museum My Role improvement; the issue is closed.
- [Current portfolio checks](portfolio/check-results.txt). Keep the full career
  reflection private in Canvas.
- Final Website URL: https://joshmathai.github.io/The-Career-Engineered-Portfolio/portfolio/project.html

## Bench & Bolt — my Group Customer Studio final

- [Personal project article](bench-bolt/) with my coordinator-workflow contribution,
  a short demo, the simulated change, and the real team issue/fix/retry links.
- [My contribution PR #6](https://github.com/FangzeW1/Group-Customer-Studio/pull/6)
  was integrated through team PR #10. The team reports the integrated app deployed.
- I reran the latest team code with AI assistance: 123 tests passed against
  revision 8b7292d. [Checks and evidence boundaries](bench-bolt/checks.txt).
- Final Website URL: https://joshmathai.github.io/The-Career-Engineered-Portfolio/bench-bolt/
  — my own portfolio article, distinct from the shared Review 2–4 links.

## DevDesk — current simulated VM playground

JoshMathai with AI assistance. The user directed a VM-style demo with four
separate stack screens and chat in the center. The scripted assistant can fix
sample code, change simulated connections, apply a demo firewall policy, restart
the sample backend, add a mock task, rename the preview, and report demo checks.
It does not call an AI model or control a real machine. No model installation is
needed. [Try it](devdesk/) · [Article](devdesk/project.html) · [Command setup](devdesk/server/README.md#vm-demo-commands).

The saved workspace now includes chat, rules, service state, title, tasks and
bounded logs. Existing account privacy, sign-out/sign-in and legacy saves remain.
The public version stores locally; the Flask version stores under the account.
The earlier real assistant-discovery review remains credited to issue #2; this
new layout still needs its own real peer retry. Current checks are in
[devdesk/checks.txt](devdesk/checks.txt).

## DevDesk — earlier simplified demo (superseded above)

JoshMathai with AI assistance. The creative app now centers on three steps:
inspect one bug, try its sample fix, and save the investigation. Extra logs,
data, and additional saved-record actions are collapsed. Real account storage,
private history, account updates, and the existing two examples remain available.

- [Short project article and presentation answers](devdesk/project.html).
- [Run the account app](devdesk/server/README.md), then open http://127.0.0.1:5057/.
- The public GitHub Pages version remains a browser-local sample. The Flask
  account app runs locally; no public backend has been provisioned.
- Twelve account tests passed. JavaScript syntax, shared portfolio generation,
  portfolio checks, and the local-link check passed. Browser checks confirmed
  account save/sign-out/sign-in recovery, a second account's empty history,
  browser-local save/refresh, the optional example, and the explanation button.
- Layout checked at 1280px and 320px; the phone page fits without horizontal
  overflow after fixing the example selector's narrow layout.
- [Peer issue #2](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/2)
  and its [actual successful retry](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/2#issuecomment-7468949275)
  are linked in the article. That feedback covers the earlier assistant-button
  improvement; the simplified layout/account task still needs a fresh peer check.

<a id="creative-improve-and-hand-off"></a>
## Creative Project — Improve and Hand Off

Updated December 6, 2026. This account version supersedes the earlier static-only prototype records below.

**Direct submission link:** [DevDesk Improve and Hand Off](https://joshmathai.github.io/The-Career-Engineered-Portfolio/devdesk/handoff.html#improve-and-hand-off).

### What changed and why

The new checkpoint explicitly asks for sign-in, private history, account updates, and finding the same result after signing out and back in. Added a locally runnable Flask/SQLite account app around the existing simulated workspace. Registration, password hashing, authentication, account-owned saved records, display-name/password updates, and sign-out are real. The assistant and sample services remain simulations; no AI key is needed.

[Follow the setup steps](devdesk/server/README.md), then open http://127.0.0.1:5057/. The public GitHub Pages app remains a static demo with browser-local notes. It does not run the Python server. No public backend hosting has been configured. Local SQLite history persists in `~/.devdesk-data/` across server restarts.

### Reviewer task and actual peer status

Create an account and sign in. Investigate the task-list incident, ask why it fails, preview/simulate a fix, and save a named investigation with a note. Sign out and back in, then reopen the same result. Update your display name with your current password and verify that history remains. Use a second account to check private history. Try without coaching, then swap roles.

Use the [creative review issue template](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/new?template=programming-review.md). **Peer issue received:** [DevDesk review #2 from jmb26243](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/2), December 6, Chrome on an HP laptop. The reviewer completed the static task but took time to find the assistant. Added a prominent **Open assistant** button beside the opening description; it moves keyboard focus and scrolls to the assistant heading. This accepts the suggestion because the assistant should be discoverable before someone reads all four service panels. [Improvement commit f900766](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/f900766) · [Interface change](devdesk/index.html) · [navigation behavior](devdesk/app.js). Desktop and 320px browser checks confirmed heading focus and direct navigation; Tab continues to the first suggested question. The same reviewer <a href="https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/2#issuecomment-7468949275">reported a successful retry on December 6</a> and closed #2. The newly simplified layout and account/private-history task have not yet been observed by a classmate. The account implementation is owner-directed; the museum portfolio issue remains separate.

### Checks and explanation

Twelve automated tests passed locally with real CSRF protection enabled: authentication, save/sign-out/sign-in persistence, two-account ownership separation, restart persistence, account updates, password-change session invalidation, stale-save rejection, validation, escaping, and asset boundaries. Local browser checks passed registration, sign-in, investigation save, sign-out/sign-in recovery, display-name update retaining history, and the static demo save adapter. [Exact recorded checks and limits](devdesk/checks.txt) · [test source](devdesk/server/tests/test_accounts.py) · [CI workflow/results](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/workflows/devdesk-checks.yml).

GitHub [account/portfolio CI run 47706933948](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/47706933948) and [Pages deployment 47706931341](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/47706931341) succeeded for [account implementation 2d6fb9d](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/2d6fb9d). The assistant-discovery follow-up is recorded in the check log.

A small functional Strategy selects browser-local or account-backed persistence behind the same save boundary. The server determines ownership from the signed-in session and uses a version check to reject stale writes. Josh chose the concept and scope; Codex assisted implementation, scenarios, tests, and documentation. Tests verify specific behavior, not every AI-generated claim or a full security audit.

[Creative research](programming-research/index.html) stays separate from [career research](research/index.html). Keep the full career reflection in private Canvas. Public backend hosting, live AI, project connectors, and real code execution remain unimplemented. Reuse the handoff URL for the December 7 or 10 demo after adding real peer evidence.

<a id="devdesk-prototype"></a>
## DevDesk — historical first prototype

Updated December 6, 2026. Josh selected a development dashboard to replace Coin Dash and requested a very basic first version for partner review. **DevDesk** is the working name. This supersedes the earlier Coin Dash direction; it is not the final application draft.

- [Try DevDesk](https://joshmathai.github.io/The-Career-Engineered-Portfolio/devdesk/) · [source](devdesk/) · [current creative project plan](programming-research/index.html) · [recorded checks](devdesk/checks.txt).
- The portfolio now features DevDesk as the active creative case study. Earlier museum coursework and the continuing group case study remain available.
- Coin Dash's [plan and model evidence are archived](programming-research/coin-dash-archive.html). No game work was resumed.

### Current behavior and limits

DevDesk displays sample frontend code/UI, backend routes, database rows, and logs together. Two incidents cover a frontend/API route mismatch and a query/schema column mismatch. Suggested questions and a basic keyword router select predefined explanations of that evidence. The reviewer can preview a sample diff, simulate the displayed result, save a named investigation with notes, reopen it after refresh in the same browser, export it, or delete the local note.

**This is an interactive browser prototype, not live AI.** There is no model API, project connector, real command/code execution, running backend/database, registration/login, or server-owned history. “Database” is a sample HTML table; logs are fixed examples; simulated fixes only change displayed data. localStorage is browser-local and may be unavailable or cleared. Saved-note export offers a portable text copy.

Josh supplied the concept and first-version scope. Codex assisted implementation, examples, documentation, and verification. No automated or AI-operated check is attributed to a real classmate.

### Partner task

Start at DevDesk. Inspect “Task list will not load” and explain the mismatch using the frontend, backend, and logs. Ask why it fails, preview the proposed change, and simulate it. Add a note, save the investigation, reopen it from Saved investigations, then refresh and find it again. Try the profile incident. Explain what is sample behavior and what remains unbuilt.

Use the in-app **Partner review** tab and [creative-project issue template](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/new?template=programming-review.md). Record the first actual obstacle; choose a useful change with a reason; link the code and actual check; have the same reviewer retry that same task. No real DevDesk review or retry has occurred yet.

### Verification

JavaScript syntax, shared portfolio generation/content links, and local HTML assets/fragments passed. Local browser checks exercised both sample fixes, save/reopen/refresh, note export, reset preserving saved notes, unsupported-question limits, Enter navigation, and document widths at 320px and 1440px. See [exact scope and limits](devdesk/checks.txt). Publication observed December 6: both portfolio layouts, the DevDesk HTML/JavaScript/CSS/check log, the new project plan, and the Coin Dash archive returned successfully and matched the pushed files byte-for-byte. [Implementation commit](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/a62d94e) · [successful Pages deployment](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/47694043336).

### Later draft — planned at the first-prototype checkpoint

Choose a genuine AI workflow and provider; define minimal project input; build authentication, owned records and private history on a backend; add account maintenance and sign-out; test user isolation, failures, and persistence. Decide separately whether to add approved real edits or commands. Keep the first live AI workflow small rather than promising unrestricted project control.


### December 6 — complete futuristic demo scope

Josh clarified that a finished, good-looking futuristic demo is sufficient; live API-backed behavior is not required for this version. No API key was created and no server was deployed. The untracked, unfinished backend draft was moved out of the repository; it is not part of the published demo.

Refined DevDesk into a dark command center with cyan/violet accents, a stack diagram, and an Inspect → Explain → Simulate → Save progress strip. Added quick actions (Ctrl/Cmd K, Escape to close), saved-note search/status filters, editing an existing investigation without duplication, export of the current context snapshot, and local deletion with Undo. Earlier saved records remain compatible.

**Review:** use the existing five-step task: select the task-list incident, ask why it fails, preview/simulate a change, save a note, reopen it, then refresh. Ask the partner to report the first confusing action through the in-app review link. A short email task was drafted for Josh; no email or separate GitHub review request was sent.

**Checks:** local browser retry covered both sample fixes, saving/updating with unchanged record count, search, empty filtered results, delete/Undo, refresh persistence, dialog actions and keyboard open/close, and layout widths of 320/1280/1440px. The Copy logs success notice appeared; clipboard contents were not independently confirmed through the browser tool. Export and publication results are recorded in the check log. These remain AI-operated checks, not real classmate feedback.

**Limits:** sample services and simulated AI are labeled in the workspace. No genuine model, cloud account system, connected repository, database execution, or real code repair is claimed. The existing museum-role review, team details, and a real DevDesk review/retry remain on the missing-evidence list.

Publication observed December 6: DevDesk HTML/JavaScript/CSS/check output, both portfolio layouts, and the updated plan returned successfully and matched local files byte-for-byte; the alternate layout succeeded on retry after one transient request failure. [Demo implementation](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/8457ddb) · [readability refinement](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/0c6c4b4) · [successful deployment](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/47699222669). The canonical live demo loaded in the browser, explanation text measured 16px, and its document fit 1280px and 320px viewports.

### Missing information and evidence to keep track of

- Current group project name, purpose, live app, shared repository, Josh's contribution, and supporting screenshot/code/issue/test links. Josh deferred this update.
- Existing [portfolio review #1](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/1): jmb26243 could not find a clearly labeled “My Role” section in the museum README. The My Role section and direct case-study link now address that observation (museum commit be3e521); the real reviewer retry remains pending.
- [DevDesk review #2](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/2) has an assistant-discovery improvement and recorded checks in the creative handoff; the same reviewer’s retry remains pending. The account workflow still needs real classmate review.
- Public backend hosting and any future live-AI/project integration remain unimplemented. Local accounts, owned persistence, account updates, and automated checks are implemented; follow the current creative handoff above.

## Portfolio Plan record

Updated November 10, 2026 · IS218–003 · Plan due November 12, 2026, 2:30 p.m. Eastern.

- Career research: [browsable research site](https://joshmathai.github.io/The-Career-Engineered-Portfolio/research/)
- [Repository](https://github.com/JoshMathai/The-Career-Engineered-Portfolio) · [research source](research/index.html)
- [AI/programming exploration research site](https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/) · [source](programming-research/index.html). This distinct URL belongs in Creative Project Plan. Both sites are cross-linked and share this repository. The museum is not being substituted for it.

This is the continuing project record, not an additional report. Public research, dates, original-source links, role criteria, three duties per role, evidence gaps, comparison, audience assumptions, two visual drafts, four stories, and a next experiment are [on the research site](research/index.html). Full career reflection, full personal role comparison, and personal eligibility circumstances belong in private Canvas.

### Decisions and scope

Research question: what evidence should an NJIT IT & Cybersecurity candidate build now for entry-level NJ/NY opportunities while exploring future AI engineering work?

Keep the existing IT Support / SOC Analyst / Security Analyst direction. The three AI employer descriptions inform longer-term learning; they do not establish entry-level fit. A local entry-level original posting remains the next research gap. The proposed troubleshooting lab is planned, with no claimed result.

Primary reader: an entry-level IT/cybersecurity recruiter; alternative: a project client. Reader needs remain hypotheses. Voice: clear, practical, accountable; brand character: Sage. Compare an evidence grid and editorial narrative using the same content. Provisionally choose the grid for scanning; have a partner validate the decision. Retain HTML/CSS, the black palette, white buttons, and GitHub Pages from AGENTS.md. Add research at `/research/` while retaining the existing portfolio. No audio or narration is used.

AI assisted research summarization, structure, HTML/CSS, and checks. Original employer text was retrieved and checked against the summaries on November 10. Palantir’s page required a direct HTTP fetch after the search reader returned 403. Unknown deadlines remain “not stated.” Palantir’s old embedded posting date is separated from the current access date. AI title novelty, universal remote work, and automatic entry-level suitability are not supported claims. Verification of the summaries does not prove the employer still accepts applications or that the candidate qualifies.

### Partner review loop

**Status: pending.** Owner confirmed no partner presentation or feedback has occurred. The public issues API returned no open issues on November 10. No peer approval, review change, or retry result is claimed.

Give a partner the [task on the site](research/index.html#review). Have them try before explaining. Record specific feedback using the [GitHub issue template](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/new?template=career-review.md). As owner, accept/defer with a reason, link accepted documentation changes and actual verification, then have the same reviewer retry the affected task. Record the result before closing a resolved issue.

Issue: pending · Owner response: pending · Accepted change: pending · Verification: pending · Reviewer retry: pending.

### Verification log

- Employer sources: retrieved November 10, 2026; details and source/date limitations appear beside each role. All 17 distinct external research links returned HTTP 200; Palantir succeeded on retry after a temporary 502.
- Local HTML, fragment, and asset checks: passed November 10; reproduce with `python3 scripts/check_site.py`.
- Browser/mobile/keyboard checks: not run. Browser preview access was declined by the browser security gate. Responsive CSS, native links, headings, a skip link, and focus styles are present; these are not a substitute for an actual browser check.
- GitHub Pages: both research URLs returned HTTP 200 on November 10, and their HTML matched the pushed source byte-for-byte. [Pages deployment/check log](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/42889246638).
- Partner review and reviewer retry: not run.
- Cross-links: both research sites link to each other, their source, and this record.

### Canvas short update

Change: [research implementation commit](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/156a06ed409374104073603fe0ca0a8633f74d5b) · Check: [reproducible checker](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/156a06ed409374104073603fe0ca0a8633f74d5b/scripts/check_site.py) and [deployment log](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/42889246638). Peer issue/change/retry links remain pending real feedback.

Current work: [career research site](https://joshmathai.github.io/The-Career-Engineered-Portfolio/research/) · [repository](https://github.com/JoshMathai/The-Career-Engineered-Portfolio) · [same project record](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/README.md#portfolio-plan-record). Add the actual review issue/change/check links after review; do not claim pending work is complete.

Changed / Added source-based career research, public direction comparison, and two portfolio layout drafts.

Checked / Original sources and external links, local link/fragment checks, and both published pages matching source; browser and partner checks not run.

Next / Present both sites to a partner and record feedback and retry. Coin Dash is now the owner-selected programming topic.

<a id="portfolio-review-2"></a>
## Portfolio Review 2 — First working slice

Updated November 18, 2026 · IS218–003 · Due November 19, 2026, 2:30 p.m. Eastern.

Current work: [A / evidence grid](https://joshmathai.github.io/The-Career-Engineered-Portfolio/) · [B / project journal](https://joshmathai.github.io/The-Career-Engineered-Portfolio/portfolio-story.html) · [repository](https://github.com/JoshMathai/The-Career-Engineered-Portfolio). This continues the portfolio record above; no separate report is required.

### Draft and design decision

Both options use the **same introduction, case studies, résumé, profile/repository links, and contact action**, generated from [one content template](portfolio/page.html.template) by `python3 scripts/build_portfolio.py`. A uses an evidence grid with a compact current-work index. B uses a journal-style introduction and sequential project rows. The two HTML pages are lightweight presentation options within one website.

Provisionally retain A for an entry-level NJ/NY IT/cybersecurity reviewer who needs to scan status and evidence quickly. B gives explanations more space but takes longer to scan. This is a design judgment informed by the [existing audience/design research](research/index.html#design), not a measured hiring or usability result. A real reader should compare the same task in both options before the choice is called validated. Black styling, white actions, HTML/CSS, and GitHub Pages follow the existing AGENTS.md. No game development was resumed for this portfolio update.

### Case studies and accurate scope

- **Coin Dash, individual creative project:** the owner-selected rules and fairness decision, research, AI-assisted probe, actual output, limits, and next step. The existing result was reproduced: 162/5,000 random-only layouts had no reachable coin; all 5,000 guarded samples had one. This is a geometric model, not a playable game. Godot/Blender, accounts, saved scores, and real playtesting remain unimplemented; work is paused for the Windows setup.
- **Museum, earlier individual coursework:** links the published exhibit, its source, and README attribution. The README describes developer-directed design/revisions with ChatGPT and AI image-generation help. Observed November 18: live HTML matches GitHub main and internal fragment targets exist. This does not verify all historical claims, image provenance, browser accessibility, or the whole development history.
- **Group Customer Studio:** **not started**, confirmed by Josh on November 18. Customer selection, scope, responsibilities, shared repository, and contribution evidence are next steps. The public case study says that no contribution has been made yet; it will be updated with actual work as the team progresses.

The résumé link retains the exact supplied `Mathai_Resume.pdf`. Own GitHub, LinkedIn, portfolio repository, research pages, and professional email are visible. No résumé claims were rewritten as independently verified qualifications. Private career reflection remains for the private Canvas submission.

### Checks and review

Run from the repository root:

```sh
python3 scripts/build_portfolio.py --check
python3 scripts/check_portfolio.py
python3 scripts/check_site.py
```

Observed November 18: both generated pages match their template; both have identical main text/links; the case-study sections, layout switch, owned profile links, and résumé target are present; local target/fragment checks passed across four pages and 63 references. [Recorded structural-check output](portfolio/check-results.txt).

External checks: GitHub/repository/museum links returned HTTP 200. LinkedIn returned 999 to the automated request, so its profile content is **not verified**; the existing owner-supplied profile URL is retained.

**Browser checks observed November 18, after fresh owner authorization (AI-operated verification, not classmate feedback):**

- Inspected both published layouts at 1280×900 and phone-width viewports of 390×844 and 320×780. Document width stayed within the viewport; case-study body text measured 16px in the current stylesheet. These are browser viewport checks, not physical-device testing or a full accessibility audit.
- Activated both layout links by keyboard and verified the selected option. Enter on the skip link now focuses `main`; the next Tab reaches the résumé-request action with a visible outline. The case-study disclosure opens with Enter and closes with Space.
- Opened Career Research and Creative Project from the navigation and verified their expected page headings. The group card and work index visibly say **Not started**.
- Activated the résumé link by keyboard and reached `Mathai_Resume.pdf`. The file matches the supplied PDF; this browser's inline PDF renderer exposed a blank preview, so inline rendering here remains unverified. The PDF itself was previously rendered and inspected separately.
- Corrected the group-card style modifier and made the main skip target focusable. Increased small case-study text/labels and replaced the fixed stylesheet query with a content hash after detecting a cached old stylesheet. [Status/readability/focus change](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/c88efc2) · [cache-version fix](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/5070434).
- Localhost preview remains blocked by a saved browser permission; checks used the deliberately published public site. The temporary local server was stopped. No browser policy was bypassed.

Real peer task, issue, owner response to peer feedback, accepted peer change, and reviewer retry remain pending.

Publication observed November 18: both layout pages, stylesheet, current résumé, and check log returned HTTP 200 and matched the pushed files byte-for-byte. [Implementation change](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/b9b71c5) · [successful Pages deployment](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/44347842297).

Give a real partner this task: find the individual project and identify completed versus planned work; find the group contribution or identify the missing evidence; open code/checks, résumé, and profiles; find contact. Repeat in A and B without coaching. Record the first specific obstacle through the [portfolio issue template](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/new?template=portfolio-review.md), decide implement/investigate/defer/decline with a reason, link an accepted change and verification, then have the same reviewer retry before closing a resolved issue.

Peer issue: pending · Decision: pending · Accepted peer change: pending · Verification: pending · Reviewer retry: pending. Automated/AI critique is not claimed as classmate feedback.

### Portfolio Review 2 — Canvas short update

Work: [portfolio draft A](https://joshmathai.github.io/The-Career-Engineered-Portfolio/) and [option B](https://joshmathai.github.io/The-Career-Engineered-Portfolio/portfolio-story.html) · [repository](https://github.com/JoshMathai/The-Career-Engineered-Portfolio) · [same project record](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/README.md#portfolio-review-2) · [check source](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/scripts/check_portfolio.py) and [actual check output](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/portfolio/check-results.txt) · [implementation change](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/b9b71c5) · [successful deployment check](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/44347842297). Add the actual peer issue/change/retry links when available.

Changed / Built two presentation options from one content source with current case studies, résumé, owned profiles, and contact.

Checked / Shared content, local links, published files, desktop/phone-width layouts, sampled keyboard paths, and résumé destination. LinkedIn content, inline PDF preview, and real peer review remain unverified or pending.

Next / Start the group project with teammates and record a real partner's issue → response/change → verification → retry; manually confirm the professional profile and PDF preview in a regular browser.

## Creative Project Plan record

**Historical Coin Dash record through November 19.** The current project is [DevDesk](#devdesk-prototype); its earlier game plan is [archived](programming-research/coin-dash-archive.html).

Latest update November 19, 2026 · IS218–003 · Review 2 plan/SPEC checkpoint due November 19, 2026, 2:30 p.m. Eastern. Original Plan checkpoint: November 12 (historical).

### November 19 clarification — plan/SPEC only

The owner supplied the November 19 clarification: this existing Review 2 slot takes the **Creative Project plan/SPEC**, and a working application is not required for this checkpoint. The original working-slice instructions describe later implementation. [Canvas pacing announcement](https://njit.instructure.com/courses/70713/discussion_topics/518687?is_announcement=true). The announcement could not be independently retrieved by the automated reader; the provided clarification governs this update.

**Chosen SPEC:** [Coin Dash project plan](https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/#plan). Build the simple, single-player coin chase with a ten-second reset timer, progressively fewer/farther coins, a minimum of two, and at least one fairly reachable option at each reset. Keep the chosen Godot/GDScript approach, optional Blender assets, and future Django/SQLite account wrapper.

**One named planned check:** [APP-01 — Timer reset, scoring, and expiry](https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/#planned-check). Start at score 0/time 10; collect one coin with about six seconds left; expect exactly +1 point and a reset to ten seconds. Let time expire; expect game-over once with scoring disabled. Replay should reset score/time. **Status: planned, not run in an app.**

The five stories, tool comparison, proposed data/architecture, and pattern comparison remain in the same research site. Sign-up/sign-in, gameplay, saved results, private history, account maintenance, and their functional checks remain future implementation. The earlier 5,000-layout Python result is an observed geometric-model check only; it does not establish game, account, persistence, or browser-app behavior. Real peer feedback and retry remain pending.

Documentation checks on November 19: local HTML targets/fragments and shared portfolio generation/content checks passed. This revision has not received new browser/visual checks; browser tooling is unavailable in the current session. Publication observed November 19: the updated research URL returned HTTP 200 and its HTML matched the pushed source, including the plan-only notice, chosen SPEC, and APP-01 planned check. [SPEC change](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/ec0de02) · [successful deployment check](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/44547800676).

### November 19 — Canvas submission update

Submit this updated research-site link: **https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/**

Supporting links: [repository](https://github.com/JoshMathai/The-Career-Engineered-Portfolio) · [same project record](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/README.md#creative-project-plan-record) · [named planned app check](https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/#planned-check) · [documentation-check source](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/scripts/check_site.py).

Changed / Updated the Coin Dash research site with the chosen SPEC and the November 19 plan-only scope.

Checked / Documentation links, section targets, and published HTML matching source after successful deployment. APP-01 is planned and unrun; the earlier geometry probe is separate observed evidence.

Next / Get real partner feedback on the SPEC, then build and test the application in a later implementation stage.


[Coin Dash research site](https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/) · [repository/source](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/tree/main/programming-research) · [career research site](https://joshmathai.github.io/The-Career-Engineered-Portfolio/research/).

Website navigation now has a direct **Creative Project** tab for Coin Dash, alongside **Career Research**. Both remain separate pages with their own Plan records and cross-links.

### Owner decision and Plan scope

Josh selected **Coin Dash** on November 11, replacing Synthetic Log Lab. Run to collect a coin within ten seconds; each collection resets the timer. Difficulty gradually reduces available coins from six to a minimum of two and increases placement distance. At every reset, at least one coin must be reachable with reaction time allowed, but the player chooses which to chase without a safe-coin marker. Poor choices can still lose. All initial tuning values are hypotheses.

The [browsable plan](programming-research/index.html) contains the question, rules, two game concepts, two audience/presentation approaches and first-screen sketches, Dream/Promise/Experiment, original dated sources, chosen stack and fallback, five checkable stories, and a rough account/task/data sketch. This is the same continuing record, not another report or a completed game.

**Stack decision:** Godot/GDScript for a small 3D game; Blender is optional for simple GLB character/coin assets after a primitive greybox works. Compare with a 2D Canvas/JavaScript fallback. Investigate a Django/SQLite account-and-score wrapper using maintained framework authentication. The research sites remain HTML/CSS on GitHub Pages; the eventual account app needs server hosting. Nothing has been installed or provisioned for the game/backend.

**Working promise:** account → gameplay/replay → saved score → private dashboard → edit display name/change password with current-password verification. Keep ownership server-enforced. No enemies, obstacles, multiplayer, public rankings, or complex character animation in the initial scope. Client score reporting is not cheat-proof. The optional creative experiment does not replace the full required account journey.

### Evidence and next check

AI assisted the plan and mathematical probe. Source capabilities were verified against official Godot, MDN, and Django documentation on November 11. Godot's original import guide establishes the Blender/GLB workflow. The timer, web export, asset import, and account integration still require execution in their actual stack. No human playtest or Blender work is claimed.

- **Run:** `python3 programming-research/fairness_probe.py`
- **Actual output:** [fairness-results.txt](programming-research/fairness-results.txt) · [probe source](programming-research/fairness_probe.py).
- **Assumptions:** 60×40 arena, constant speed 5 units/second, 10-second clock, 2-second reserve; a maximum 40-unit safe path. The player has no obstacles or acceleration in this model.
- **Observed November 11:** random-only placement had no reachable coin in 162/5,000 samples; guarded placement had at least one in 5,000/5,000. Bounds, minimum distance, unique positions, coin-count floor, 30 forced fallback cases, and a reachability boundary passed.
- **Limit:** a fixed-seed geometric sample, not a universal proof or human/gameplay fairness result. No timer/collision, Godot browser export, account/database, or actual gameplay checks have run.
- **Site checks:** `python3 scripts/check_site.py` passed for three HTML pages and 31 local references; unique IDs, one main heading per page, language/viewport metadata, and résumé PDF signature checked. Browser visual/mobile/keyboard checks remain unrun after the earlier preview denial.
- **Source-link check:** all eight technical/course links on the Coin Dash page returned HTTP 200 on November 11.
- **Change:** [Coin Dash implementation commit](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/3421ddd) · [successful GitHub Pages deployment](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/43048026814). The live Coin Dash page, probe source, and result file returned HTTP 200 and matched the pushed files byte-for-byte on November 11. Peer feedback remains separate from this implementation.

**Next experiment:** make a primitive Godot arena, verify a single-thread Compatibility web export, and measure actual time to one of the last two coins. Tune distance/reserve after a short partner session. The [five stories and checks](programming-research/index.html#plan) also cover replay, score persistence, private data, and account maintenance for later work. Compare a simple spawn function with a placement-strategy interface; retain the simpler design unless the interface helps compare the two policies.

### Partner review

[Programming research feedback template](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/issues/new?template=programming-review.md).

Task: trace Timer documentation → ten-second reset rule → gameplay story; explain the reachable-coin guarantee and its limits; compare first-screen sketches. Log an actual observed problem, owner response, accepted change, verification, and the same reviewer's retry before closing the issue. Topic approval from the owner does not count as peer review.

Issue: pending · Owner response: pending · Accepted peer change: pending · Verification of peer change: pending · Reviewer retry: pending.

### Original November 12 Plan — historical update

Current work: [Coin Dash research site](https://joshmathai.github.io/The-Career-Engineered-Portfolio/programming-research/) · [repository](https://github.com/JoshMathai/The-Career-Engineered-Portfolio) · [same project record](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/README.md#creative-project-plan-record) · [fairness check source](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/programming-research/fairness_probe.py) and [actual output](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/blob/main/programming-research/fairness-results.txt). [Implementation change](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/commit/3421ddd) · [successful publication check](https://github.com/JoshMathai/The-Career-Engineered-Portfolio/actions/runs/43048026814). Add actual peer issue/change/retry links when available.

Changed / Replaced Synthetic Log Lab with Coin Dash: rules, two concepts, audience/layout options, sources, stack comparison, five stories, and account/data plan.

Checked / Original technical sources, local site references, a 5,000-layout fairness model, and published files matching source after successful Pages deployment. Engine/gameplay/account/browser and partner checks not run.

Next / Build the greybox, test the ten-second rule and browser export, and complete real partner feedback and retry.


## December 4, 2026 — Portfolio navigation and readability

Improved both portfolio layouts through the shared template: direct résumé and contact navigation, a GitHub hero action, visible project tool labels, dated November 18 evidence notes, a direct contact email, and a back-to-top link. Refined card styling, responsive headings, and mobile actions while retaining the black theme, white buttons, and existing project status statements.

Validation: shared-template generation, identical main content/links, and local HTML/asset/fragment checks passed (four pages, 74 local references). Local HTTP preview returned 200. AI-operated browser checks found document width equal to viewport width in both layouts at 319px and 1280px. At 319px, sampled navigation, layout, hero, and project links measured at least 44px tall. Contact navigation focused the contact section; both layout links reached the selected presentation. These are sampled browser checks, not a full accessibility audit or peer review. The back-to-top link passed structural target checking, but its browser activation was not verified because the browser click failed after restoring the viewport.

Changes are local and have not been published. Historical project results retain their original observation dates; no new gameplay, group contribution, external source verification, or peer feedback is claimed.
