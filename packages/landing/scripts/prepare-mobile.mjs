import { writeFileSync } from 'node:fs';

writeFileSync(
  'out/index.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./calendar/"><title>Open Tear-Off Calendar</title><script>location.replace('./calendar/');</script></head><body><p><a href="./calendar/">Open the calendar</a></p></body></html>`
);
