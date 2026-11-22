<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Security & permissions

Telos features are most useful when each person, connected account, and automated action stays inside a clear workspace trust boundary.

Source: [/docs/account-security](https://app.telosplatforms.com/docs/account-security).

## Use the right account and workspace

Sign in with your own account, keep workspace membership current, and verify the active workspace before connecting sources or creating shared work.

## Grant only the access a workflow needs

Review connector permissions and automation actions separately. Reading a source does not automatically justify sending, changing, or deleting information in that service.

- Require human approval for unfamiliar or high-impact writes.
- Remove unused connectors and revoke credentials that may have been exposed.
- Review sensitive generated work before it is shared outside the workspace.

## Keep workspace access separate from server credentials

Workspace membership controls who can operate Telos in the signed-in app. Developer API keys authenticate trusted backend services only for operations listed in the public API reference; they have a separate lifecycle, scope model, and storage boundary. A developer key is not a substitute for a signed-in app session for billing, connector management, or workspace administration.

[Read the Authentication guide](authentication.md)[Open API reference](https://app.telosplatforms.com/developers/reference)
