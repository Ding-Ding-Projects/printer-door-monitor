# Printer Door Monitor web page redesign

This folder holds the design boards for the rebuilt web page in `server/public`.

## Files

- `canvas.json`: the canvas index. One feature category per page: Sign-in and setup, Monitor workspace, Cool down, Settings and password, Narrow phone. Every board has a sticky note beside it. The canvas opens on Sign-in and setup.
- `*.dc.html`: nine boards in the Design Component format. They load their runtime from `support.js`, which the design tool supplies and which is not stored here.
- `frames/`: rendered frames of every board, plus dark, alternate accent with motion off, and reduced-motion renders.
- `REHEARSAL.md`: review notes.

## Boards

| Board | Page | Size | Shows |
|---|---|---|---|
| `SignIn.dc.html` | Sign-in and setup | 1440 x 900 | Sign in, "Forgot the password?" open |
| `Setup.dc.html` | Sign-in and setup | 1440 x 900 | Setup wizard, printer step |
| `Monitor.dc.html` | Monitor workspace | 1440 x 1230 | Doors, Cool down (cooling), Door chime, Recent activity |
| `Log.dc.html` | Monitor workspace | 1440 x 900 | Door log with a regular expression search |
| `CoolDown.dc.html` | Cool down | 1440 x 1660 | Off, waiting, cooling, cooled, stopped after five minutes |
| `Settings.dc.html` | Settings and password | 1440 x 1180 | Appearance, printer connection, change password with an error, version |
| `PhoneMonitor.dc.html` | Narrow phone | 360 x 2700 | Monitor with bottom navigation |
| `PhoneLog.dc.html` | Narrow phone | 360 x 2200 | Log rows as labelled cards |
| `Queue.dc.html` | Print queue | 1440 x 1020 | Printing, retrying after a failed upload, waiting, done, cancelled |
| `History.dc.html` | History | 1440 x 1100 | Days rail, regular expression search, kind filters, history entries, repository health |
| `PhoneSignIn.dc.html` | Narrow phone | 360 x 780 | Sign in with the password help open |

## Tweaks

Every board carries the same three, with the same defaults:

- `accent` (colour, default `#1b6b52`): the seed colour. Primary, containers and switches derive from it in light and dark.
- `motion` (boolean, default on): off stills every animation and transition on the board.
- `dark` (boolean, default off): the dark scheme.

## Motion

Per board, normal motion: cards rise in with a stagger, door tiles follow, buttons and chips have hover, press and focus states, switches spring between positions, segmented buttons grow their tick, the snackbar slides up.
More dramatic motion where it carries meaning: an open door's leaf swings and a halo pulses around it (Monitor, PhoneMonitor); the connection dot pulses while connected; during cool down the fan icon spins and the ring counts down; the cooled tick pops in; new log rows and recent activity slide in when a door moves.
Reduced motion (the system setting) and the `motion` Tweak both stop all of it; the end state is what shows. `frames/Monitor-reduced-motion.png` matches `frames/Monitor.png`.

## How the boards were made

The boards were generated from the built page's own markup, captured in headless Chrome against a local mock of the API with fake data (documentation address `192.0.2.50`, serial `00M00A000000FAKE`), and wrapped with the page stylesheet scoped under `.pdm`. So the boards and the page match by construction. The frames were rendered with a small stand-in for the design tool runtime that only fills the `{{ }}` values; they are renders of the boards, not captures of a running monitor. No remote fonts or assets are used: the boards and the page use the system font stack and inline SVG icons.

## Fixes this redesign covers

- Checkboxes: replaced by Material 3 switches (yes or no settings) and filter chips (door choice), all custom drawn, with 48 px targets.
- Door choice wrapping: chips sit in a fixed grid (four across on desktop, two on a phone) and never wrap their labels.
- Log table header: fixed column widths and a sticky header aligned with every row; real column names replace the old icon and empty header.
- Regular expression toggle: a `.*` toggle button inside the search field, filled when on, announced to screen readers, with a match count and an error tied to the field.

## Open items

- The cool down card is coded against the agreed contract (`settings.cooldown`, `cooldown` in `/api/state` and the stream, `POST /api/cooldown`). It was checked against the mock only, not the real server or a printer. If the server lacks it, the card shows a notice and the switch reverts.
- Change password was checked against the mock (400 for short passwords, 403 for a wrong current password).
- Not tested with a real screen reader; keyboard order and labels were checked by inspection and an automated label check.
- The design tool itself has not opened these boards yet.

## Fixes after the first review, 28 November 2026

- Door tiles and the cool down panel were rebuilt on every printer report, which restarted their
  motion about once a second. They are now rebuilt only when a door or the cool down phase
  changes; the numbers update in place. Checked in headless Chrome against the real server.
- On a 360 px phone the app name was cut off; it now takes two lines. The boards and frames were
  regenerated.

