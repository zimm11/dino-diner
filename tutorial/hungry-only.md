Pax just ate, but her table still fills the screen during the lunch rush. Let me see only the dinosaurs waiting for food.

### How to see it

1. Start with four hungry dinosaurs and serve Pax a steak.
2. Reload. Pax is full, and all four tables remain visible.
3. There is no way to hide the guests who have eaten.

### Acceptance criteria

- Keep `GET /api/dinosaurs` unchanged. Add `GET /api/dinosaurs?hungry=true` to return only guests with `fed: false`, in their original order. Reject other values, repeated parameters and unknown keys with HTTP 400.
- Add a keyboard-accessible **Hungry only** checkbox beside the lunch count. Start unchecked. Checking it requests the filtered list. Unchecking restores all guests.
- After feeding Pax, the filtered view shows Kincaid, Cole and Mars at tables 02, 03 and 04. The count still reads **1 of 4 served**.
- When the filter is on, serving a meal immediately removes the guest. When everyone has eaten, show **Everyone’s full!** and keep **Reset tables** available. Reset restores all four hungry guests.
- Extend `server.test.js` with filtered, unfiltered, empty and invalid query cases. Keep the existing checks passing. Use the current Node and browser APIs. No migrations, dependencies or infrastructure changes are needed.

This is a repeatable tutorial. Review the draft on your personal fork and leave this issue open.
