# Roadmap

## Cool-down persistence, 1.3.1

- [x] Preserve an explicit on or off setting through repeated setup and restart and keep open tabs synchronized.

## Door chimes, 1.3.0

- [x] Preserve shared defaults and allow independent sounds for each door and movement.
- [x] Add twelve opening and twelve closing melodies and match the native buzzer pitch encoding.
- [ ] Listen to automatic and preview chimes on a physical printer.

## Password recovery, cool down and a modern page, 1.2.0

- [x] Replace a forgotten page password from the hosting computer or from Bambu Studio.
- [x] Cool the printer down after a print, from the monitor.
- [ ] Verify the published 1.2.0 image: Compose start, password replacement and the page over the LAN.
- [ ] Confirm the cool down and its temperature readings on a real H2C.
- [ ] Confirm on a real H2C which note numbering the chimes need, and match Bambu Studio.
- [ ] Let the setup wizard set a new page password.

## Setup from another app, 1.1.0

- [x] Let Bambu Studio set the printer, chimes and a first password through docker exec, never replacing a chosen password.
- [x] Answer with a one-time sign-in link so the page opens signed in.

## First version

- [x] Watch the four door sensors over the printer's LAN MQTT link, with first-run setup and a password.
- [x] Log every opening and closing with the open time, searchable with plain text or a regular expression.
- [x] Ring the door chimes on the printer, never while it prints, with Preview.
- [x] English, Cantonese and bilingual text, light and dark themes.
- [x] Image for x86-64 and ARM64, compose.yaml, host.bat with background and log modes, local or over SSH.
- [x] Portable setup wizard that deploys locally or to a Docker host over SSH.
- [ ] Confirm the door readings and the chimes on a real H2C.
- [ ] A full regular expression builder for the log search (today: a plain or regular expression switch).
- [ ] Notifications to a phone when a door stays open.
