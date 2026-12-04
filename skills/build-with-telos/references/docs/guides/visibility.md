<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# API visibility

Use recent usage events and automation run history to understand what ran, which model was involved, and where cost or failure originated.

Source: [/docs/visibility](https://app.telosplatforms.com/docs/visibility).

## Inspect recent organization activity

Workspace admins can review recent usage events with the user, model, feature, token count, estimated cost, and timestamp for each recorded activity.

- Filter by user when one account shows an unexpected increase.
- Filter by model to separate expensive model use from higher request volume.
- Filter by feature or source to find the product surface responsible for the activity.

[Open recent usage events](https://app.telosplatforms.com/platform/workspace)

## Use run history for workflow visibility

Automation run history shows whether a workflow completed, stopped, or failed and preserves the execution result needed to investigate. Pending requests show approvals or clarifications that prevented a run from continuing.

Suggested flow

You

Telos

Your workspace

1. 01

   ### You: Find the affected run

   Start with the automation, time window, and observed outcome.

2. →

   02

   ### Telos: Review its status

   Separate a failed execution from a run waiting for approval, clarification, or a connected account.

3. →

   03

   ### Your workspace: Compare the usage event

   Use the same time, user, feature, and model to locate the related metered activity.

4. ←

   04

   ### Telos: Correct the boundary

   Update the instruction, connector, schedule, or approval policy before retrying.

## What visibility means today

Visibility has two surfaces. Usage reporting provides request-level token and cost summaries, and Telos does not provide a public usage export. Quality provides trace and run evidence: an authorized workspace admin can export an individual Quality run at GET /api/quality/runs/{run\_id}/export. Captured prompts, responses, and span input/output exist only when workspace content capture was enabled for that record’s environment; they are not guaranteed to exist. Workspace admins set capture environments and production or test retention, and can purge stored sensitive Quality content. An admin can also turn on zero data retention for developer API requests: Telos then captures no prompt or response content and turns memory off on every API key in the workspace, while request metadata is still recorded. Signed-in users see their own automation history in the app. A trusted backend with automations:read can read only the history owned by its API-key owner, including a direct run URL. Use trace export for an authorized per-run diagnostic artifact, not as a usage-data export.

Note: Use safe evidence first

When troubleshooting, share timestamps, feature names, models, and request identifiers where available. Do not copy credentials or sensitive prompt content into support messages.

[Read automation history API examples](https://app.telosplatforms.com/docs/automations#approve-history-api)[Open Automations API reference](https://app.telosplatforms.com/developers/reference/automations)[Open Quality API reference](https://app.telosplatforms.com/developers/reference)
