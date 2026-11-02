# State Machine — Notes
File: `lib/monitor/state-machine.ts`

A single failed request should not wake you up at 3 AM. The state machine only
flips to DOWN after several failures in a row.

## States
`unknown` (never checked) · `up` · `down`

## Rules
```
check OK:
    status = up, failures = 0
    transition = "recovered" only if previous status was down

check FAILED:
    failures = failures + 1
    if failures >= failure_threshold:
        status = down
        transition = "went_down" only if previous status was NOT down
    else:
        status stays the same (still counting)
```

`transition` is the only thing that triggers an incident and an alert, so you get
**one** alert when it goes down and **one** when it recovers — never repeats.

## Example (threshold = 2)

| Check | Result | failures | status | transition |
|-------|--------|----------|--------|------------|
| 1 | OK   | 0 | up   | — |
| 2 | FAIL | 1 | up   | — |
| 3 | FAIL | 2 | down | **went_down** (alert) |
| 4 | FAIL | 3 | down | — (no repeat alert) |
| 5 | OK   | 0 | up   | **recovered** (alert) |

## Notes
- One success is enough to recover; only going DOWN needs the threshold.
- Threshold is per endpoint (1–10, default 2).
- A `unknown` endpoint that keeps failing becomes `down` once it reaches the threshold.
