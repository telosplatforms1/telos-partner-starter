<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Companies

Make AI multiplayer. Bring people, shared context, and costs together in one company workspace.

Source: [/docs/companies](https://app.telosplatforms.com/docs/companies).

## One workspace for your company

A Telos workspace brings your company’s users, AI configuration, and usage together. Each person keeps their own identity, while shared projects give teams a place to work together. Your applications connect through credentials belonging to that workspace.

[Persistent identity across apps](https://app.telosplatforms.com/docs/identity)

## How companies are created

A company is represented by a Telos workspace. In the new-account checkout flow, Telos creates the workspace, gives it a unique company\_id, and makes the account creator its administrator. The workspace uses the supplied company name, or the account name when no company name is provided.

- Create developer API keys from an account in that workspace. Requests use the workspace associated with the key.
- Add application users with POST /api/users. They join the API key owner’s workspace; this endpoint creates user profiles, not new companies.
- Applications authorized to use the same company context should use credentials and user mappings for that workspace.
- There is currently no standalone public company-creation endpoint. If your product serves multiple companies, plan the workspace boundaries before connecting their users.

[Create an API key](https://app.telosplatforms.com/platform/api-keys)[Multi-company app architecture](https://app.telosplatforms.com/docs/app-architecture)

## Build multiplayer AI experiences

Give each teammate their own identity and bring them into shared projects. Members can work from the same project context, documents, and task boards, with permissions determining what each person can do. Your app can use this shared work to support team workflows.

- Projects group conversations, documents, and tasks around a shared outcome.
- Project invitations let people accept membership before joining.
- Owners manage the project, contributors can change shared work, and viewers have read access where those roles apply.
- Company membership does not automatically make every personal conversation or memory visible to every teammate.

[Projects and shared work](https://app.telosplatforms.com/docs/tasks-projects)

## Give the team shared context

Keep project briefs, documents, and decisions with the work they belong to. When a request includes a project, Telos can use the relevant context available to the requesting user. Teammates can build on shared material while retaining their own conversation history and personal context.

| Scope   | What it brings together                                                       |
| ------- | ----------------------------------------------------------------------------- |
| Person  | The user’s profile, memory, conversations, and connected accounts.            |
| Project | Shared work and context available through project membership and permissions. |
| Company | The workspace’s members, AI configuration, usage, and billing administration. |

[Documents and context](https://app.telosplatforms.com/docs/documents-context)

## Choose which apps can participate

Connect company-authorized backends to the same workspace and map their users to persistent identities. Your backend checks app access and company membership before making a request. Telos resolves the supplied user inside the workspace selected by the API key.

- Use separate server credentials for integrations so they can be rotated or revoked independently.
- API key scopes grant operations; project permissions and user identity determine access to shared work.
- Per-app context permissions are not a separate Telos grant system today. Enforce app-specific access rules in your backend.

[API authentication](authentication.md)[Identity and access](https://app.telosplatforms.com/docs/identity#authentication)

## See what the whole team costs

Telos records usage against the resolved user and rolls it up to the company. Administrators can review organization totals and per-user costs, while model usage helps explain what drives spend. This gives you a shared view of AI costs across people using the workspace.

- Track tokens, costs, active users, and usage trends.
- Use per-user attribution to understand who is generating usage.
- Review the workspace budget and extra-usage settings alongside actual spend.
- Company admins manage payment details and subscriptions through the billing portal.

[Usage and cost reporting](api-usage.md)[Billing and budgets](billing.md)[Model prices](models.md#pricing-and-publication)

## Connect your company

Start with a workspace API key, map your application’s users to Telos profiles, and send their verified identities with chat requests. Add project scope when the conversation belongs to shared work. For products serving multiple companies, keep tenant membership and key selection in your trusted backend.

[Start building](quickstart.md)[Multi-company app architecture](https://app.telosplatforms.com/docs/app-architecture)
