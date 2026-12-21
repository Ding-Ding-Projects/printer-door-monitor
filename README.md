# Printer Door Monitor

A small web app that watches the doors of a Bambu Lab printer over its LAN link. It shows each
door (front door, top cover, left and right doors) as open or closed, keeps a log of every
opening and closing with how long the door stayed open, and can ring a chime on the printer's
buzzer when a door opens and another when it closes. Chimes wait while the printer is printing.
It was written for the Bambu Lab H2C and runs in Docker, so it keeps watching while every
computer with Bambu Studio is closed.

Documentation site: https://ding-ding-projects.github.io/printer-door-monitor/

## Run it

Pick one of three ways. All of them use the published image
`ghcr.io/ding-ding-projects/printer-door-monitor` (x86-64 and ARM64) and the tracked
[compose.yaml](compose.yaml), and keep the settings and the door log in the
`door-monitor-data` volume.

- **Setup wizard (GUI).** Download `PrinterDoorMonitorSetup-<version>.exe` from the latest
  [release](https://github.com/Ding-Ding-Projects/printer-door-monitor/releases/latest). It is a
  single portable file. Choose this computer or a Docker host over SSH (for example
  `docker@my-docker-host`), check Docker, pick the port and version, and install. It pulls the
  image, starts it, waits for the health check and opens the page from this computer before it
  says it is done.
- **host.bat.** Double-click it for a menu, or run it with options:

  ```bat
  host.bat --detached
  host.bat --logs
  host.bat --detached --remote docker@my-docker-host
  host.bat --stop --remote docker@my-docker-host
  host.bat --set-password
  host.bat --detached --port 8791 --tag 1.0.0
  ```

  `--detached` starts the monitor in the background and prints its address. `--logs` starts it
  and then shows its status and logs: F pauses or resumes following, S switches the service,
  R refreshes, Q leaves the view and keeps the monitor running. `--stop` stops it and keeps its
  data. `--remote` runs any of these on a Docker host over SSH, using your existing SSH key.
- **Docker Compose.**

  ```sh
  docker compose pull
  docker compose up -d
  ```

  `DOOR_MONITOR_PORT` (default 8790) and `DOOR_MONITOR_TAG` (default `latest`) change the
  port and the version.

Then open `http://<host IP>:8790/`.

## Print queue

When the printer is busy, Bambu Studio can hand the job to the monitor instead of giving up: the
**Queue** button in the Send print job dialog uploads the sliced 3MF here. The monitor keeps the
file in its data volume and sends the next job by itself once the printer reports idle, finished
or failed, no cool down is running and, after a finished print, the plate has been cleared (a door
opened and closed, or **Plate is clear** pressed on the page; this wait can be switched off). The
file goes to the printer over FTPS on port 990 and the print starts with the same `project_file`
command Bambu Studio sends, with the plate, filament mapping and options chosen in the dialog.

A failed upload, a refused command or a printer that never starts keeps the job and tries again
after 20 seconds, then waits twice as long each time up to 10 minutes, for at most 20 attempts. A
print that fails on the printer is not restarted by itself. The **Queue** page shows every job
with its state, lets you reorder, retry, cancel or pause the queue, and keeps the last 100
finished jobs. It has not been verified on a physical printer.

![Queue page](docs/screenshots/queue.jpg)

## History kept forever

Every printer state change, printer error and HMS code, door event, queue change, cool down action,
connection change and a temperature sample every five minutes is written to a Git repository in
the data volume (`history/`), one file per day (`YYYY/MM/DD.jsonl`), committed every minute and
never pruned. The **History** page lists the days, filters by kind, searches with plain text or a
regular expression, exports a range of days as JSON lines and downloads the whole repository as
a Git bundle that `git clone` reads directly.

![History page](docs/screenshots/history.jpg)

## Cool down after a print

Turn on **Cool down** and, when a print finishes, fails or is stopped, the monitor turns the part,
auxiliary and chamber fans to full until the bed and the chamber (where the printer reports it)
are at or under 40 °C, or for five minutes at most. It works while every computer with Bambu
Studio is closed. Switching it on during a print counts; switching it on after a print has ended
waits for the next one. Turning it off while the fans run stops them, and a new print takes the
fans over. It is off until you turn it on. It has not been verified on a physical printer.

## First run

The page starts with a short setup:

1. **Password.** Choose the password for the page. The first visitor sets it. A monitor that
   was set up before keeps its password in the data volume; if you do not have it, run
   `host.bat --set-password` on the computer that hosts the monitor (add `--remote user@host`
   for another host).
2. **Printer.** Enter the printer's IP address, serial number and LAN access code, all shown on
   the printer screen under its network settings. The monitor connects at once and shows whether
   it worked. The access code stays on the server; the page never shows it again.
3. **Chimes.** Turn the chime on, use **Choose chimes for** to set defaults or give the front door, top cover, left door and right door their own opening and closing sounds. Each list has 19 tunes and **Silent**. **Use default** restores inheritance for that one movement. Try a selection with **Preview**, and choose which doors ring. This step can be skipped.

The **Cool down after each print** switch saves immediately. Its saved state appears in other open monitor tabs. Running setup again preserves the choice.

### Set up from Bambu Studio in one click

The Device page of the Material Design build of Bambu Studio has a **Door monitor** section in
its Door chime card. **Set up door monitor** does all of the above without any typing: it runs the
published image on this computer or on a Docker host over SSH, waits for it to be healthy, fills in
the printer selected in Bambu Studio (IP address, serial number, LAN access code) and the chimes
chosen in the card, and opens the page already signed in. It sets a random password only when the
monitor has none. It replaces an existing one only when you type a new password in the card and
press **Set password**.

This works through `docker exec`: the server writes a random provisioning key into its data
volume at every start, and `node src/provision-cli.mjs`, run inside the container, sends the
settings to the server over the container's own loopback with that key. Only someone who can
already run commands in the container can use it. The answer carries a one-time sign-in link that
works once, within five minutes:

```sh
echo '{}' | docker exec -i printer-door-monitor node src/provision-cli.mjs
```

The request takes `password`, `printer` (`host`, `serial`, `accessCode`), `chime` (`enabled`,
`open`, `close`, `doors`, and optional `byDoor` overrides such as `{"left":{"open":"paper_kite"}}`) and `setupDone`, all optional; `{}` only asks for a new sign-in link.

## How it works

The monitor connects to the printer's MQTT service on port 8883 with TLS, as user `bblp` with
the LAN access code, subscribes to `device/<serial>/report` and asks for a full report. It reads
the doors from bits 23 to 26 of `print.stat` (front door, top cover, left door, right door), with
bit 23 of `print.home_flag` as the fallback for the front door, and door detection support from
bit 12 of `print.fun`. This is the same decoding Bambu Studio uses; the printer maker does not
document it. The first reading after connecting only records the state, so a door that is already
open does not count as an opening.

A chime is sent as a `gcode_line` command: `M17`, `M400 S1`, `M1006` notes on all three buzzer
voices, `M1006 W`, `M18`. It turns the motors on and releases them afterwards, so it is never sent
while the printer is running, paused, preparing or slicing; the log records those as "waited,
printing".

Some printer firmware only allows LAN connections from other software in LAN-only mode or with
developer mode turned on. If the page shows a connection problem with the right IP, serial number
and access code, check that setting on the printer.

## Development

```sh
cd server
npm ci
npm test
npm start
```

`server/` is the web app, `wizard/` the setup wizard, `scripts/host.ps1` the script behind
`host.bat`, and `docs/` the documentation site.

## Status

See [HANDOFF.md](HANDOFF.md) and [ROADMAP.md](ROADMAP.md).

## Dim Sum condition

The dim sum code (the dim sum surprise, its switch and the dim sum release code
names) can never be turned off and may not be modified, removed or bypassed
without written permission. See `LICENSE`.

## Feature conditions

Each feature the software ships is protected by its own condition in `LICENSE`. No one may modify,
remove, disable or bypass a protected feature without written permission.
