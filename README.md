# Signal Desk

**A customer uses 92 of 100 paid seats. Usage grew 12% this month. Should Sales call?**

Not yet. Six invited teammates are stuck trying to join. I built Signal Desk to show how one more piece of customer context changes a go-to-market decision.

**[Open the interactive demo →](https://cgarcia4863.github.io/signal-desk/)** · No login, no setup. All eight accounts and every dollar amount are fictional.

[![Signal Desk showing an account queue and the Forma Studio onboarding simulation](preview.png)](https://cgarcia4863.github.io/signal-desk/)

## Try it in 45 seconds

1. Open **Compare rules** under the queue. Three accounts qualify on usage and growth alone. Adding support evidence changes the owner of one account representing $48,000 of existing ARR.
2. With **Forma Studio** selected, click **Activate 6 stuck seats**. At 98 active seats and no outstanding issues, Sales can ask about the next rollout.
3. Lower **30-day growth** to **4%**. The same account now goes to Customer Success. High utilization alone does not establish expansion intent.
4. Open **View handoff** for an internal brief, or filter and export the queue as CSV. **Reset demo** restores the starting state.

## How it works

| Priority | Observable signal | Team | Next move |
| --- | --- | --- | --- |
| Recover | At least one invited user reports an open access issue | Support | Help them activate and verify the outcome |
| Expand | No stuck invites, at least 90% active seats and at least 5% growth | Sales | Ask about plans before proposing more seats |
| Monitor | All other accounts | Customer Success | Check adoption and revisit demand |

The queue sorts by play, then existing annual recurring revenue (ARR). A stuck invite represents a reported issue, **not** an unanswered invitation. The simulation keeps active, stuck and unused seats separate. Growth is an independent input. Moving accounts changes their owner, never their contract value.

## Engineering choices

- **Explainable by design.** The thresholds are illustrative, not learned from customers. A deterministic model makes it easy to identify which signal changed a recommendation and test boundary cases.
- **Local only.** Native JavaScript modules, HTML and CSS. No tracking, external services, CRM writes, accounts or runtime dependencies. Reloading clears changes.
- **Separate rules from presentation.** [model.mjs](model.mjs) holds the fixtures, validation, ranking and comparison. [app.mjs](app.mjs) renders the queue, seat chart and handoff. [Tests](model.test.mjs) run with Node's built-in runner.

```sh
git clone https://github.com/cgarcia4863/signal-desk.git
cd signal-desk
node --test model.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Use Node 22 and Python 3, then visit http://127.0.0.1:8000/.

## What I would validate before production

Match workspace IDs across product, billing and support records. Route stale or uncertain matches to review. Compare this policy against a usage-and-growth baseline in shadow mode, measuring successful activation, repeated support requests and qualified opportunities separately. The simulator makes no claim of incremental revenue.

Built by [Clément Garcia](https://github.com/cgarcia4863) as an independent GTM engineering project.
