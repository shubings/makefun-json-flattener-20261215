# Fastest Nested JSON Flattener to Dotted CSV

![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/shubings/makefun-json-flattener-20261215/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/shubings/makefun-json-flattener-20261215/reward.svg)

Competition: [Fastest Nested JSON Flattener on make.fun](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flatten a JSON array of nested objects into a deterministic
dotted-column CSV table in Node.js 22, standard library only:
sorted columns, input row order, RFC-4180-style quoting exactly
where needed and nowhere else. Least CPU time wins.

One walk collects the column set while flattening each row into a
flat record; output is assembled with a single join per row rather
than string concatenation in a loop. Edge cases — empty objects,
nulls, arrays, commas and quotes inside strings — are handled per
the contract and covered by local tests.

## Run

```bash
node main.ts
```

Reads the JSON input and writes the CSV table per the bounty
contract.

## Files

- `main.ts` — the flattener.
- `LICENSE` — MIT.
- `.makefun/owner.json` — entry wallet claim file.

Revised after local tests: quoting edge cases re-verified.
