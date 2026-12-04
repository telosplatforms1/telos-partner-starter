<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Create and link users

Create workspace-scoped Telos user profiles from your backend. Your app can keep handling end-user login.

Source: [/developers/users](https://app.telosplatforms.com/developers/users).

## Users are profiles, not login sessions

### Create a Telos user profile

Call POST /api/users with your stable external\_user\_id so Telos can attach memory, chat context, and usage to that user.

### Keep your own login

Your product can authenticate users however it already does. Telos does not need the user's password or app session.

Your users do not need Telos accounts. In the default integration, your product logs them in, and your backend sends Telos their stable `external_user_id`.

## Create or update a user

```bash
curl "$API_URL/api/users" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "email": "user@example.com",
    "name": "Jane User",
    "picture": "https://example.com/jane.png"
  }'
```

Reusing the same `external_user_id` updates the profile in the API key owner's workspace.

Requires the users:write API-key scope. Email is optional; omit it when your product does not have one. The API returns email as null when absent. Repeated emails are allowed for external profiles, including across workspaces, and never link a customer to a Telos app login. The company\_id comes from your API key; user\_id and telos\_user\_id are the same stable Telos UUID. external\_user\_id is your own identifier.

```bash
// 200 OK — representative response when email and name are supplied
{
  "user_id": "9d1306d3-247f-44de-b589-62140ec68b28",
  "telos_user_id": "9d1306d3-247f-44de-b589-62140ec68b28",
  "external_user_id": "user_123",
  "company_id": "469028b7-e376-4098-bd28-7599949c8ba5",
  "company_name": "Acme",
  "email": "user@example.com",
  "name": "Jane User",
  "picture": "https://example.com/jane.png",
  "company_role": "user",
  "created": true
}
```

## Handle user API errors

Every error from `POST /api/users` uses a stable envelope. Use `error.code` for program logic, show `error.message` to people, and include the request ID when contacting support.

```bash
{
  "error": {
    "code": "validation_failed",
    "message": "Request validation failed.",
    "retryable": false,
    "request_id": "f3a4b05a-5fd3-4a1d-b345-3487a423959c",
    "field_errors": [
      {"field": "external_user_id", "code": "invalid_format", "message": "external_user_id contains unsupported characters."}
    ]
  }
}
```

### Fix before retrying

400, 401, 402, 403, 413, and 422 errors are not retryable. Correct the request, API key, billing state, or input first.

### Retry safely

429, 500, and 503 errors are retryable. Honor Retry-After when it is present, and send the returned request ID to support if the error persists.

| Status    | Stable error codes                                        |
| --------- | --------------------------------------------------------- |
| 400       | invalid\_request, workspace\_required                     |
| 401 / 402 | invalid\_api\_key, billing\_required                      |
| 403       | insufficient\_scope, user\_limit\_reached                 |
| 413 / 422 | request\_too\_large, validation\_failed                   |
| 429 / 500 | rate\_limit\_exceeded, internal\_error                    |
| 503       | database\_unavailable, billing\_verification\_unavailable |

## How Telos resolves the user on a chat request

A developer API key belongs to one Telos user and one workspace. On`POST /v1/assistant/messages`, Telos resolves the public user identifier as the pair`(API key workspace, external_user_id)`. The same external ID can therefore exist safely in two different workspaces.

```bash
Authorization: Bearer <workspace A key>
external_user_id: "user_123"

-> find "user_123" only inside workspace A
-> bind the chat turn to that Telos user's profile, memory,
   sessions, projects, usage, and connected integrations
```

### When external\_user\_id is present

Telos finds that active user inside the API key owner's workspace and uses the user's internal identity throughout the chat pipeline. Create the profile with POST /api/users first.

### When external\_user\_id is omitted

The chat runs as the developer API key owner. Send external\_user\_id for product end users so their context is not attached to the developer's own profile.

## Identity errors and safeguards

### Unknown user: 404

If external\_user\_id does not identify an active user in the API key owner's workspace, Telos returns 404 User not found. It never searches another workspace.

### Conflicting identity: 403

Do not also send a different payload.user\_id, userId, auth\_provider\_id, or authProviderId. A value that conflicts with the resolved user returns 403.

[Import memories through your own MCP](../guides/partner-mcp-import.md)

## Connect with Telos: let people share their profile

`external_user_id`keeps a profile private to your workspace. To use a person's own Telos profile instead, send them through an OAuth consent screen. They sign in or create a Telos account (one profile per verified email), see what your app asks for, and approve. Your workspace pays for the model usage; the context, sessions and memory stay the person's.

### 1. Register your app

Open Platform → API keys → OAuth apps. Add exact redirect URIs and choose the scopes people may grant. Server-side apps can also get a client secret.

### 2. Send the person to authorize

Use the authorization code flow with S256 PKCE. The consent screen shows your app name, the scopes, and a memory choice.

### 3. Exchange the code

POST the code and your PKCE verifier to the token endpoint. You get a bearer token that expires in 90 days; there are no refresh tokens, so ask again after expiry.

### 4. Call the API as the person

Send the token as a normal bearer key and omit external\_user\_id. Sending it returns 403 grant\_cannot\_select\_user.

### 5. Link your existing app user

After each token exchange, POST /api/users/link from your backend with the token, your client\_secret and the signed-in user's external\_user\_id. Only apps with a client secret can link users. While the connection lasts, your server key gets 409 user\_linked\_to\_telos for that ID, so use the token. If the person chose it on the consent screen, Telos copies what your app knew about them into their memory once.

```bash
# 1. Redirect the person's browser here
$API_URL/api/oauth/authorize?response_type=code&client_id=$CLIENT_ID
  &redirect_uri=https%3A%2F%2Fyourapp.com%2Fcallback
  &scope=assistant%3Aread+assistant%3Awrite
  &state=$STATE&code_challenge=$CHALLENGE&code_challenge_method=S256

# 2. They approve and return to your redirect URI with ?code=...&state=...
curl "$API_URL/api/oauth/token" \
  -d grant_type=authorization_code -d client_id=$CLIENT_ID \
  -d redirect_uri=https://yourapp.com/callback \
  -d code=$CODE -d code_verifier=$VERIFIER   # add -d client_secret=... for confidential apps

# 3. Link the person to their profile in your app (from your backend)
curl "$API_URL/api/users/link" -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"external_user_id":"user_123","client_secret":"'"$CLIENT_SECRET"'"}'
# -> {"linked": true, "memory_import": "queued"}

# 4. Use the access_token like an API key, as that person
curl "$API_URL/v1/assistant/messages" -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"surface":"core","payload":{"query":"What did I decide about pricing?","stream":false}}'
```

### Open the consent screen in a popup

To keep people on your page, open the same authorize URL in a popup window instead of redirecting. Telos refuses to load inside an iframe or in-page modal, so people always see the real Telos address before they approve. Your redirect URI page hands the result back to the window that opened it. A cancelled request returns error=access\_denied.

```javascript
// In your app
const popup = window.open(authorizeUrl, "telos-connect", "popup,width=480,height=680");
window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin || event.source !== popup) return;
  const { code, state, error } = event.data;
  // Check state matches what you sent, then send code + your PKCE verifier
  // to your server for the token exchange.
});

// On your redirect URI page (same origin as your app)
const result = new URLSearchParams(window.location.search);
window.opener?.postMessage(
  { code: result.get("code"), state: result.get("state"), error: result.get("error") },
  window.location.origin,
);
window.close();
```

People can revoke an app anytime under API keys, and approving again replaces only the same installation’s previous connection. Revoking an app in OAuth apps revokes every connection people gave it. Every app a person approves shares that one profile, so ask only for the scopes you need.

## API keys stay on your server

Authenticate requests with a Telos developer API key from your backend. Never send this key to browser or mobile clients. GET /v1/me returns the user, workspace, and scopes a key acts with.

```bash
curl "$API_URL/v1/me" \
  -H "Authorization: Bearer $TELOS_API_KEY"

# Or:
curl "$API_URL/v1/me" \
  -H "X-API-Key: $TELOS_API_KEY"
```

## Optional Auth0 is under Users

If you want Telos/Auth0 to manage passwords for your users, use the[Optional Auth0 user auth](https://app.telosplatforms.com/developers/users/auth0) page. Most teams should keep their own auth and use`POST /api/users`.
