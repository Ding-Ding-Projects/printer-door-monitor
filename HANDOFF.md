# Handoff

## Print queue and history, 1.4.0, 8 December 2026

- **Queue** (`src/queue.mjs`, `src/ftps.mjs`, `POST /api/queue`): Bambu Studio uploads the sliced
  3MF with the monitor password in `x-monitor-password` and its print options as base64 JSON in
  `x-print-params`. `nextAction` sends a job only when the printer is connected and idle, finished
  or failed for 10 seconds, no cool down runs and, with **Wait for a clear plate** on (default),
  a door opened and closed after the last finished print. A send uploads over FTPS port 990 and
  publishes `project_file`; no start within 3 minutes, an upload error or a refused reply retries
  after 20 s doubling to 10 min, 20 attempts at most. A print that fails on the printer is marked
  failed and waits for a manual retry.
- **History** (`src/history.mjs`): JSON lines per day in a Git repository in `DATA/history`,
  committed every minute and on shutdown, never pruned. The image now installs `git`.
- **Pages**: Queue and History in `public/app.js`, designed in `design/Queue.dc.html` and
  `design/History.dc.html`.

Checked: `npm test` (41 tests); a scratch server with uploads, reorder, cancel, history search,
regex, export and bundle; both pages in a browser at 1280 and 375 pixels with live updates.
Not checked: a send to a physical printer (FTPS, `project_file` reply, AMS mapping on the H2C)
and the published image.

## Cool-down persistence, 1.3.1

Cool down now keeps the choice made on the monitor when Bambu Studio runs setup again. The dedicated Bambu Studio switch can still change it. Browser checks verified both switch positions, synchronization across two tabs, page reload, repeated setup, and a container restart. All 29 server tests passed.

## Door chimes, 1.3.0

Version 1.3.0 adds separate opening and closing choices for all four doors, 24 new tunes, and M1006 pitch encoding matching Bambu Studio. Existing settings supply the defaults. The 28 server tests passed. Browser checks on the built container verified saved choices, Silent, preview requests and restoring defaults at a width of 360 pixels. Physical playback remains unverified.

## Password recovery, cool down and a modern page, 1.2.0, 28 November 2026

- A monitor set up before keeps its password in the data volume, so a later setup asked for a
  password nobody had. `host.bat --set-password` (typed twice, never shown) and Bambu Studio's
  **Set password** now replace it through `docker exec` with `replacePassword: true`, which also
  signs every browser out. Provisioning without that flag still never replaces a password.
- **Cool down**: when a print ends the monitor turns the three fans to full, and off once the bed
  and chamber are at or under 40 C or after five minutes (`src/cooldown.mjs`,
  `src/temperatures.mjs`, `POST /api/cooldown`). Off until switched on. Bambu Studio hands it the
  selected printer's cool down at setup.
- The page was redesigned; see `design/HANDOFF.md`.

Published from `2962e4c`: image `ghcr.io/ding-ding-projects/printer-door-monitor:1.2.0` (also
`latest`) for amd64 and arm64, and the normal release `v1.0.0-3` with the setup wizard.

Checked: `npm test` (26 tests). Not checked: the new image in a container, the fan commands and
temperature readings on a physical printer, `host.bat --set-password` against a running container,
and the chime note numbering: Bambu Studio now sends printer note numbers (MIDI minus 23), while
`src/chimes.mjs` still sends MIDI numbers.

## Setup from another app, 1.1.0, 12 November 2026

Bambu Studio MD3 can now set the monitor up in one click. `src/provision-cli.mjs`, run inside the
container with `docker exec -i`, posts a request to `/api/provision` over the container's
loopback with a random key the server writes to `/data/provision.key` at every start. The request
may set the printer, the chimes, `setupDone`, and a password only when none exists; the answer
carries a one-time sign-in link (`/login/<token>`, five minutes, single use). Printer and chime
checks moved into `src/settings.mjs`, shared with the browser setup.

Checked: `npm test` (15 tests, including a watched failure of the never-replace-a-password test),
the route against a local server (wrong key 403, link signs in once, reuse gives no cookie), and
Bambu Studio's Set up door monitor against image 1.1.0 on this computer and on a Docker host over
SSH: both healthy, password set, chimes on, link works from the LAN address.

## First version, 12 November 2026

Printer Door Monitor: a Docker-hosted web app that watches the doors of a Bambu Lab printer
(written for the H2C) over its LAN MQTT link, logs every opening and closing, and rings the
door chimes from Bambu Studio MD3 on the printer's buzzer. Delivered as an image for x86-64 and
ARM64, a tracked `compose.yaml`, `host.bat` (menu, `--detached`, `--logs`, `--stop`,
`--remote user@host`), a portable setup wizard that deploys locally or over SSH, and a
documentation site.

Checked before the first push: the server unit tests (`npm test`, door decoding, edges, chime
G-code, sessions, and a regression test for a crash when the printer settings change while an
old connection is still waiting), and the built image against a stand-in printer (a TLS MQTT
broker): a front door opening and closing sent the Ding-dong and Dong-ding G-code and logged the
open time, and a door opened during a print was logged as waited without any command.

Published: image `ghcr.io/ding-ding-projects/printer-door-monitor:1.0.0` for amd64 and arm64
(pulls without a login), release `v1.0.0-1` with `PrinterDoorMonitorSetup-1.0.0.exe` (one
portable file), its checksum, `compose.yaml`, `host.bat` and `scripts/host.ps1`, and the
documentation site on GitHub Pages.

Checked after publishing: `host.bat --detached` pulled 1.0.0 and started it on a local Docker
Desktop and on an ARM64 Docker host over SSH, and on both the health check passed and the page
answered from another computer on the network. Before publishing, the built wizard exe deployed
to both kinds of target from its own buttons, `host.bat --logs` showed the status and logs and
its pause and leave keys worked with the monitor left running, and unreachable hosts or missing
images failed with a clear message and exit code 1.

Not checked: a real H2C. The door bits are the decoding Bambu Studio uses, and some firmware only
allows LAN connections from other software in LAN-only or developer mode.
