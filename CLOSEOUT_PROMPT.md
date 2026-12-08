# Printer Door Monitor continuation

Version 1.4.0 adds a print queue and a history log kept forever.

- Queue: Bambu Studio uploads a sliced 3MF to `POST /api/queue` while the printer is busy. The
  monitor sends the next job over FTPS (port 990) and starts it with `project_file` once the printer
  is idle, no cool down runs and the plate has been cleared after a finished print. Failed starts
  retry after 20 s, doubling to 10 min, up to 20 attempts. The Queue page reorders, retries,
  cancels and pauses.
- History: every printer state, error, HMS code, door event, queue change, cool down action,
  connection change and a 5-minute temperature sample goes into a Git repository in
  `DATA/history`, one file per day, committed every minute. The History page searches (plain or
  regex), filters by kind, exports a range and downloads a Git bundle.

Verified: 41 server tests; a scratch server end to end (uploads, reorder, cancel, history search,
regex, export, bundle); both pages in a browser at 1280 and 375 pixels with live updates; the
Image, Pages and setup wizard workflows for `ec0d7ee` are green.

Not verified: sending a queued job to a physical H2C (FTPS upload with TLS session reuse, the
`project_file` reply, AMS mapping) and the published image under Compose on a LAN host.

Start from main. Earlier work is recorded in HANDOFF.md.
