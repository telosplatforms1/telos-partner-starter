<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Integrations

Integrations make calendars, messages, documents, and other sources available to the Telos features that need them.

Source: [/docs/integrations](https://app.telosplatforms.com/docs/integrations).

## Connect from workspace settings

Open Settings, choose Connectors, and authorize a service using your signed-in Telos account. Review the requested permissions and select the external account intended for that connection. Connector catalog entries can be workspace-visible, while authorizations may be personal or company-managed; do not assume a teammate’s connection is shared with you.

Suggested flow

You

Telos

Your workspace

1. 01

   ### You: Choose a source

   Start with the tool that contains the most useful context for your immediate workflow.

2. →

   02

   ### Telos: Review access

   Confirm the account and permissions before completing authorization.

3. →

   03

   ### Your workspace: Wait for the right connection

   A source that syncs may need initial indexing before its content is available. A live tool connection is used when invoked and may not create a synced copy.

4. ←

   04

   ### Telos: Test one workflow

   Verify that the expected content or tool action is available before relying on it in an automation.

## Keep connections under control

Review connectors when team responsibilities change. Disconnect a source that is no longer needed and reconnect when an authorization expires or the account changes.

- A connector can only expose information available to the authorized account.
- Connected context and permission to perform an external write are separate concerns.
- Removing a connection stops future access; retention of previously created workspace artifacts follows the applicable workspace policy.

## When information is missing

Confirm the connector is still authorized, the selected account can access the source, and the first sync has completed. Then retry with a specific source name or time range.
