# Agent run log

One entry per agent run, written as it happens.

## 2026-12-02 · Run 1 · Framing interview

- **Goal:** find the game idea and write `docs/framing.md`, `GLOSSARY.md` and `docs/adr/` in one interview.
- **Prompt / spec:** the user asked for an interview to find a "crazy" game, one question at a time, with options and a recommended one, and said not to invent answers for them. Method: domain-modeling (grill-with-docs style).
- **Produced:** `docs/framing.md`, `GLOSSARY.md` (12 terms), `docs/adr/0001-third-person-3d-in-the-browser.md`.
- **Accepted / rejected:**
  - Rejected: the agent's first question offered kinds of "crazy" game ideas. The user already had the concept, so the agent switched to asking the user to describe it.
  - Accepted from the agent's recommended options: Stage as a bounded open area, Exit then Boss to clear a Stage, Mastered = used enough times, Summon rewards Run Points, staying after the Boss to keep Summoning.
  - Decided by the user against the agent's recommendation: 3D third-person instead of 2D top-down (ADR 0001).
  - Decided by the user beyond the offered options: two trees (Mastery Tree and Run Tree) instead of one Progression Tree; MVP with 2 Characters.
  - Framing approved by the user as drafted.

## 2026-12-02 · Run 2 · Spec 001 (movement in a Stage)

- **Goal:** write the first spec, `docs/specs/001-stage-movement.md`, for the slice the user picked: one Character moving in one Stage.
- **Prompt / spec:** the user picked the "movement in a Stage" option the agent offered for spec 001. The agent drafted v1 from the approved framing and left numbers as proposals for the user to approve.
- **Produced:** `docs/specs/001-stage-movement.md` v1 and its `feature_list.json` entry. The spec leaves three numbers as proposals and two open questions (jump/sprint/dash, engine).
- **Accepted / rejected:** the user did not pick any of the three jump/sprint/dash options. They answered with their vision instead: a very fast run, a lot of freedom, the player feels strong. That answer drives spec v2 (run 3).

## 2026-12-02 · Run 3 · Spec 001 v2 (fast base run)

- **Goal:** update spec 001 from the user's answer to the open movement question.
- **Prompt / spec:** the user's answer: a very fast run is part of their vision, the player has a lot of freedom and feels strong.
- **Produced:** spec 001 v2: the base movement is a very fast run (no separate sprint), a new speed acceptance check, and a proposed run speed. Jump and dash stay open.
- **Accepted / rejected:** the user accepted v2 and decided the jump/dash question: both are part of the base movement, against the agent's recommendation (jump in the base, dash as a later Technique). That drives v3 (run 4).

## 2026-12-02 · Run 4 · Spec 001 v3 (jump and dash)

- **Goal:** update spec 001 from the user's decision on jump and dash.
- **Prompt / spec:** the user's answer: both jump and dash are part of the base movement.
- **Produced:** spec 001 v3: jump and dash behaviour, three new acceptance checks, and proposed numbers for dash speed, dash charges and jumps.
- **Accepted / rejected:** waiting for the user's review of the proposed numbers.
