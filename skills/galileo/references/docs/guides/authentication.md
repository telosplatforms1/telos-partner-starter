<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# API authentication

Connect your application to Telos with a developer API key. Create a key, verify it, and authenticate requests from your backend.

Source: [/docs/authentication](https://app.telosplatforms.com/docs/authentication).

## Authenticate your backend

A developer API key identifies your backend to Telos and grants access within its workspace. Send it with API requests, regardless of how your application signs in its users. Managed authentication is a separate Telos feature for handling your application’s user signup and login.

[Managed user authentication](https://app.telosplatforms.com/developers/users/auth0)

## Create a server credential deliberately

[Create an API key (opens in a new tab)](https://app.telosplatforms.com/platform/api-keys)

Each key belongs to a workspace and user, is shown in full only when it is created, and grants only its selected scopes. Telos Platform creates 90-day keys and supports rotation and immediate revocation. You can create a key before adding payment details; paid requests require billing access.

Shell

```shell
export TELOS_API_KEY="<YOUR_TELOS_API_KEY>"
```

Suggested flow

You

Telos

Your backend

1. 01

   ### You: Sign in to Telos Platform

   Use your own platform account and confirm that you are in the intended workspace.

2. →

   02

   ### Telos: Create a named key

   Name the backend or environment that will use the credential and select the smallest useful permission set.

3. →

   03

   ### Your backend: Store the secret once

   Copy the full value into a backend secret manager. Never ship it in browser, mobile, or extension code.

4. ←

   04

   ### Telos: Verify and monitor it

   Run the developer auth check, review last-used time, and rotate or revoke the key when its owner or environment changes.

[Open API key manager](https://app.telosplatforms.com/platform/api-keys)[Read the chat integration guide](../developers/chat.md)

## Verify your API key

Send your key in the Authorization header using the Bearer scheme. GET /v1/me verifies the credential without sending a chat message. Run this after creating or rotating a key; a successful check returns authenticated: true and the key’s scopes and workspace context.

cURLTypeScript

```curl
curl "https://app.telosplatforms.com/v1/me" \
  -H "Authorization: Bearer $TELOS_API_KEY"
```

```typescript
const response = await fetch("https://app.telosplatforms.com/v1/me", {
  headers: { Authorization: `Bearer ${process.env.TELOS_API_KEY}` },
});
if (!response.ok) throw new Error(await response.text());

const auth = await response.json();
console.log(auth.authenticated, auth.scopes);
```

- Run these examples on your server, with TELOS\_API\_KEY loaded from your environment or secret manager.
- X-API-Key is also accepted. Use one authentication header per request.
- The public model catalogue at /v1/catalog and /v1/catalog/{id} requires no API key.

## Make an authenticated request

Use the same header when calling Telos APIs. This example creates a workspace-scoped profile with users:write permission. Keep your existing application login, resolve the user’s ID on your backend, and reuse that external\_user\_id in later chat requests.

cURLTypeScript

```curl
curl "https://app.telosplatforms.com/api/users" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"external_user_id": "user_123", "name": "Jane"}'
```

```typescript
const response = await fetch("https://app.telosplatforms.com/api/users", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.TELOS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ external_user_id: "user_123", name: "Jane" }),
});
if (!response.ok) throw new Error(await response.text());

const user = await response.json();
console.log(user);
```

[Continue with the quick start](quickstart.md)

## Authentication proves the caller; scopes limit the action

A valid key is not permission to call every endpoint. Public APIs check the scopes attached to the key, while workspace membership and user binding keep data inside the authenticated workspace.

- Use separate keys for development, staging, and production so one rotation does not interrupt every environment.
- Prefer the recommended read and message scopes, then add write or approval scopes only when the workflow needs them.
- Treat a 401 as a missing, invalid, expired, or revoked credential and a 403 as an authenticated caller that lacks the required scope or resource access.

| Scope                     | Permission                                                                   |
| ------------------------- | ---------------------------------------------------------------------------- |
| users:write               | Create and update application user profiles.                                 |
| assistant:write           | Assistant API: send messages, upload attachments, and delete owned sessions. |
| assistant:read            | Assistant API: list and load sessions.                                       |
| assistant:actions:approve | Assistant API: approve or reject pending write actions.                      |
| inference:write           | Inference API: model turns, media jobs, uploads, and typed evaluations.      |
| skills:read               | Search skills and read an app user’s skill library.                          |
| skills:write              | Install, update, enable, disable, or archive an app user’s skills.           |

Warning: A browser is not a secret boundary

If a developer key appears in client code, logs, screenshots, or source control, revoke it and create a replacement.

## Rotate and revoke keys

Create a replacement key, update your backend secret, and verify it with the auth-check endpoint before revoking the old key. Keys expire after 90 days by default; the key creation API allows a lifetime of up to 180 days. Review last-used timestamps in the key manager and revoke credentials that are no longer needed.

## Authentication errors

Check the HTTP status and response body when a request fails. An authenticated request must also satisfy the endpoint’s scope, workspace, and billing requirements.

| Status                | What to check                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| 401 Unauthorized      | Use the full key with the Bearer prefix or X-API-Key header. Check whether the key has expired or been revoked. |
| 403 Forbidden         | Check the required scope and confirm that the requested user or resource belongs to the key’s workspace.        |
| 429 Too Many Requests | Wait before retrying. The auth-check endpoint allows 120 requests per minute.                                   |

[Browse exact authentication schemas](https://app.telosplatforms.com/developers/reference)
