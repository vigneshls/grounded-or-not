# Grounded or not?

A small, rule-based checker for short English support replies. It compares each claim with the policy you give it and shows the matching policy text when available. It runs locally with no dependencies or API key.

## Try it

Run all five examples with Node.js 18 or later.

```sh
node cli.js
```

Pass two quoted strings for JSON output.

```sh
node cli.js "Refunds take 5 business days. Gift cards are not refundable." "Refunds take 5 business days, but shipping is free. Gift cards are refundable."
```

| Claim | Verdict | Why |
| --- | --- | --- |
| Refunds take 5 business days | supported | Matches the refund rule. |
| shipping is free. | unsupported | The policy says nothing about shipping. |
| Gift cards are refundable. | contradicted | The policy explicitly says gift cards are not refundable. |

To try longer inputs, open `index.html` in a browser. Select **Mixed**, change the refund time from 2 to 5 business days and click **Check claims**. Only the refund verdict should change.

## Run the tests

```sh
node --test
```

The examples in [examples.js](examples.js) include the expected verdicts. [checker.test.js](checker.test.js) also checks amounts, omitted conditions, negation, word order, conflicting evidence and empty inputs.

## How it works

Both the CLI and the demo call `checkClaims(reference, answer)` in [checker.js](checker.js). Each result contains `claim`, `verdict`, `reason` and an array of policy excerpts in `evidence`.

1. Split the two texts at sentence boundaries, line breaks and semicolons. Split at “and”, “but” or “yet” when both sides have a recognized verb. Keep conditional sentences together.
2. Normalize case, spacing, final punctuation, common negative contractions and a few phrases like “you may” and “you can”. Keep word order, numbers, units and currency symbols.
3. An exact match after those changes is supported. A single added or removed “not” signals a contradiction. If the policy contains both versions, return unsupported with both excerpts for review.
4. Otherwise, return unsupported. If only a number changed or a trailing condition disappeared, show the relevant rule. A changed number warrants review because two different bounds can be compatible.

**Unsupported** means the checker could not establish support. The claim could be true.

## Limits and next step

“Refunds take five business days” misses a policy that says “Refunds take 5 business days”. A sentence such as “We accept returns and cover postage” can stay in one piece. The checker also cannot infer exceptions across sentences or decide which policy facts every reply must mention.

With more time, I would add tests for equivalent amounts and durations, then normalize written numbers while preserving their units. “Five days” should match “5 days” without matching “5 weeks” or “5 business days”.
