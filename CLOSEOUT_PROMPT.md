# Printer Door Monitor continuation, 28 November 2026

Start from `main`. See the top section of HANDOFF.md.

Done: version 1.2.0 (`2962e4c`) adds password replacement (`host.bat --set-password`, or Bambu
Studio's **Set password**), the cool down after a print, and the redesigned page with its boards in
`design/`.

Published: image `ghcr.io/ding-ding-projects/printer-door-monitor:1.2.0` (also `latest`) for amd64
and arm64, digest `sha256:f46025171a16a26903527d54c844c08ba39f214a930bcd0901f1d9365b796e90`, and
the normal release `v1.0.0-3` with the setup wizard, `compose.yaml` and the host scripts.

Checked: `npm test` (26 tests), the amd64 image's revision and version labels. Not checked: the
published image or wizard running, the fan commands and temperature readings on a physical printer,
`host.bat --set-password` against a running container.

Open: `src/chimes.mjs` still sends MIDI note numbers while Bambu Studio sends MIDI minus 23; the
setup wizard has no way to set a new password; a screen reader check of the page.
