<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Billing

Billing shows the workspace subscription relationship, while Platform Usage and Workspace explain the activity behind spend.

Source: [/docs/billing](https://app.telosplatforms.com/docs/billing).

## Review the workspace subscription

Open Telos Platform, then Billing to review the workspace’s billing access status and entitlement. A workspace that is not linked to billing, or has no active subscription, displays that state directly. Renewal and cancellation details are available to company admins in the Stripe billing portal.

[Open billing settings](https://app.telosplatforms.com/platform/billing)

## Only workspace admins manage payment details

Workspace members can understand the subscription state, but only a company admin can open the Stripe billing portal to update the payment method, manage the subscription, or cancel it.

| Action                           | Workspace member | Workspace admin |
| -------------------------------- | ---------------- | --------------- |
| View subscription status         | Yes              | Yes             |
| Open Stripe billing portal       | No               | Yes             |
| Change payment method or cancel  | No               | Yes             |
| Configure workspace usage policy | No               | Yes             |

## Treat the monthly budget as an operating control

Admins configure the workspace monthly budget and extra-usage preference from Admin settings. The Usage page compares recorded spend with that target and forecasts the end of the month.

- Use the budget to make unexpected changes visible before reviewing billing.
- Review model and user breakdowns before increasing a budget.
- The current setting is not documented as a guaranteed hard-stop limit.

[Open usage policy](https://app.telosplatforms.com/platform/workspace)[Compare current usage](https://app.telosplatforms.com/platform/usage)
