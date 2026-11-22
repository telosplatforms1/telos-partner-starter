<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Run Telos safely in production

Make identity, secrets, retries, and user approval part of your integration from the beginning.

Source: [/developers/production](https://app.telosplatforms.com/developers/production).

### Treat API keys as server secrets

Use a secret manager, create separate staging and production keys, and revoke a key immediately if it reaches a browser, client log, or source repository.

### Preserve the tenancy boundary

Map every request to a verified app user before you set external\_user\_id. Do not let untrusted client input select another user’s ID.

## Launch checklist

Store TELOS\_API\_KEY only in your server-side secret manager.

Verify the calling app user before choosing external\_user\_id.

Call /v1/me after key creation or rotation, not before every message.

Use separate staging and production keys with only the scopes each service needs.

Show pending action details and get an explicit user decision before approval.

Log request IDs and safe error metadata, never prompts, keys, or authorization headers by default.

## Make failures visible and recoverable

Read the response body for its human-readable detail. Your integration should decide whether a failure is credentials, a missing user, an invalid request, throttling, or a temporary service issue.

| Status    | Meaning                                                 | What to do                                                                |
| --------- | ------------------------------------------------------- | ------------------------------------------------------------------------- |
| 401       | Missing, invalid, expired, or revoked key.              | Stop and alert an operator. Do not retry with the same key.               |
| 403       | A key lacks a scope or identity conflicts.              | Fix scope or identity mapping; never retry blindly.                       |
| 404       | The target user, session, or enabled surface is absent. | Create the user first or show a recoverable product error.                |
| 422       | A field or request shape is invalid.                    | Correct the request from the API reference before retrying.               |
| 429 / 5xx | Throttled or temporarily unavailable.                   | Use bounded exponential backoff and honor Retry-After when it is present. |

## API lifecycle and compatibility

The production base URL is `https://app.telosplatforms.com`. The current public contract version is `3.0.0`. Additive fields may appear in responses, so clients should ignore fields they do not recognize.

### Breaking changes

A breaking request or response contract change moves to a new major version. Deprecated fields and operations remain documented during their announced migration window.

### Current changelog

Version 3.0.0 puts the public API under one /v1 root with two variants, the Inference API and the Assistant API (formerly ChatKit). Old paths return 404; use the table below to migrate.

| Before 3.0.0                                            | 3.0.0                                                      |
| ------------------------------------------------------- | ---------------------------------------------------------- |
| POST /api/chatkit/message                               | POST /v1/assistant/messages                                |
| GET /api/chatkit/sessions                               | GET /v1/assistant/sessions                                 |
| GET \| DELETE /api/chatkit/session/{id}                 | GET \| DELETE /v1/assistant/sessions/{session\_id}         |
| POST /api/chatkit/execute-action (payload.approved)     | POST /v1/assistant/actions/{action\_id}/approve \| /reject |
| POST /api/chatkit/browser-agent-result                  | POST /v1/assistant/actions/{action\_id}/result             |
| POST /api/chatkit/upload                                | POST /v1/assistant/files                                   |
| GET /api/chatkit/auth-check                             | GET /v1/me                                                 |
| GET /api/chatkit/config                                 | removed                                                    |
| GET /api/models, /api/models/{id}                       | GET /v1/catalog, /v1/catalog/{model\_id}                   |
| /api/images/\* and /api/videos/\*                       | POST /v1/jobs, GET /v1/jobs/{job\_id}, POST /v1/uploads    |
| GET /api/images\|videos/config                          | GET /v1/jobs/operations?model=\<binding\_id>               |
| POST /api/evaluations                                   | POST /v1/decisions                                         |
| chatkit:message, chatkit:upload, chatkit:session:delete | assistant:write                                            |
| chatkit:session:read                                    | assistant:read                                             |
| chatkit:action:approve                                  | assistant:actions:approve                                  |
| images:\*, videos:\*, evaluations:write                 | inference:write                                            |

Existing API keys keep working: their scopes were renamed automatically.

## Published route limits

Limits apply per route and client identity. A 429 response can include Retry-After; wait for that interval before retrying.

| Routes                                                                                                                            | Limit                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST /v1/assistant/files, POST /v1/uploads                                                                                        | 20/minute                                                                                                                                                                                                            |
| POST /v1/assistant/actions/{action\_id}/approve \| /reject \| /result                                                             | 30/minute                                                                                                                                                                                                            |
| POST /api/users, DELETE session                                                                                                   | 60/minute                                                                                                                                                                                                            |
| POST /v1/messages, /v1/chat/completions, /v1/responses, /v1/assistant/messages, /v1/decisions, /v1/evaluations, /v1/jobs (3 each) | Model requests, per key and per paying workspace, by tier: free 20 and 60/minute; tier1 ($5 paid) 60 and 600; tier2 ($100, 3 days) 300 and 1,500; tier3 ($500, 30 days) 1,000 and 5,000. GET /v1/me shows your tier. |
| GET /v1/me, GET session, GET /v1/jobs/{job\_id}                                                                                   | 120/minute                                                                                                                                                                                                           |

## Use the API reference as the final contract

It is generated from Telos’ public OpenAPI schema and contains the published request fields, response schemas, authentication, scopes, rate limits, and examples for public routes.

[Open API reference](https://app.telosplatforms.com/developers/reference)
