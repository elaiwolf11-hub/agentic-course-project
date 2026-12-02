# Spec 001 · Manual play check by the user

Date: 2026-12-02. Branch: `feat/001-stage-movement`. Run with `npm run dev` in the user's desktop browser.
These are the user's own observations, reported to the agent and copied here as given.

| Check | Spec 001 acceptance item | Result |
|---|---|---|
| Frame-rate readout while running for about 10 seconds | 6 (target: average 60 fps) | Stayed at 165 fps. Pass. |
| Running, jumping and dashing into the Stage edge and into obstacles | 4, 10 | No way through any wall or obstacle was found. Pass. |
| Turn the camera with the mouse, then hold W | 2, 3 | The Character moves where the camera faces. Pass. |
| Press dash 3 times quickly | 9 | The third press does nothing; dash works again after about 2 seconds. Pass. |
| Press jump twice in mid-air | 8 | No double jump. Pass. |

Feedback outside the acceptance criteria: "feels nice", but the jump is too low. The spec sets no jump height (the build uses 1.6 m), so this goes to a later spec revision.

This is the user's check, not the blind tester's verdict. The tester's verdict is still pending.
