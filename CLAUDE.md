# Project context

Individual project for an agentic software engineering course. The project is graded only on what is in this public repository at the deadline.

Subject and scope are defined in `docs/framing.md` (problem statement, testable definition of done, out-of-scope list). Until that file exists, do not start building.

## Standing rules

These rules apply to every task and override any default or personal setting.

1. **Commit before every agent run.** Commit a clean working tree before starting any task, so each agent change is a separate, reviewable diff.
2. **Atomic, honest commit messages.** One change per commit. The message says what changed and why. Never use one-word messages such as "fix" or "update".
3. **Document as you work.** After each agent run, add a short entry to `docs/log.md`: date, goal, prompt or spec used, what the agent produced, what was accepted or rejected. Never write the log after the fact.
4. **Spec first.** Every task starts from a written specification. When the agent's output shows something new about what is needed, update the spec and commit the change before continuing. This is the specification spiral; keep at least 3 visible turns.
5. **Verification gates.** Every change is checked by tests or an explicit check that can really fail. Do not mark work done on the agent's word alone.
6. **Keep context files current.** Update this file and `docs/` whenever a decision, rule or structure changes.
7. **Ready to merge.** The final state has passing tests and a README that explains how to run the project.

## Working with other agent setups

If a builder, tester or research agent is used on this project, these rules still apply to its work.

1. **Everything graded lives in this repo.** Tests are written inside the repo. Any external verdict (for example a blind tester's report) is copied into `docs/` as evidence. Research notes that drive a decision are summarized in `docs/`.
2. **Every agent run is logged**, including headless or automatic runs: commit first, then add an entry to `docs/log.md`.
3. **One interview, not two.** Use a single interview to produce `docs/framing.md`, a glossary and decision records. Do not run a second one.
4. **One progress log.** If a `progress.md` is kept, it only points to `docs/log.md`. The course log is the source of truth.
5. **No personal paths or data** from outside the repo in any committed file.
6. **Tester verdicts PASS, FAIL and INCOMPLETE.** A check the tester cannot confirm as pass or fail is INCOMPLETE; it does not fail the round. The user rules on each INCOMPLETE check (pass or fail). The ruling is written into the spec with its date, the spec's version is bumped, and the change is committed. A passing report is copied into `docs/evidence/`.
7. **Hand-over between sessions.** A session that hands its work to the next writes `.scratch/handover.md`, which is git-ignored and never committed. `docs/log.md` holds only the course log, never a hand-over.

## Out of bounds

- No secrets, tokens or personal data in the repository.
- Do not rewrite history after pushing. The commit trail is part of the grade.
- Do not add features outside the scope in `docs/framing.md`.
