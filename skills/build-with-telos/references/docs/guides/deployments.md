<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Deployments

Deploy a repository as a static site or HTTP service. Open Deployments to see which hosting options are available for your project.

Source: [/docs/deployments](https://app.telosplatforms.com/docs/deployments).

## Deploy from a local folder

In an AWS-enabled Telos environment, run telos deploy from your app folder. No Git repository, remote, Dockerfile or provider credentials are required. The CLI uploads your current working files and waits for the deployment. An agent can run telos deploy --json for a structured result. Use a Telos login or a developer key with deployments:read and deployments:write.

- Review telos deploy --dry-run --json before the first upload. Ignored paths, symbolic links, dependency folders, .env files and common private keys are excluded. Add other secrets and private files to .telosignore. The CLI does not inspect file contents for secrets.
- A static folder with index.html goes public. Deploy the built folder for a prebuilt site. Vite, Astro and Create React App builds use npm. Review the output folder before publishing. Services use the existing project visibility or start private.
- The first upload creates a project and records a local link outside your source. Use --project PROJECT\_ID to target an empty or previously uploaded project on another machine. A repository-backed site cannot be overwritten by a local upload.
- Limit each upload to 32 MiB compressed, 100 MiB of files and 10,000 files. Builds run in an isolated sandbox and may incur charges. Follow logs with the command included in the result. The CLI waits for the deployed URL to return 2xx or 3xx at the configured health path. Use --no-wait to queue only. A deployment\_edge\_timeout means the release is active but the URL has not passed yet. Inspect the logs before retrying.

## Deploy a frontend and API together

Run the dry run at the root of one Vite frontend and one FastAPI backend. Use a package.json with a Vite build that outputs dist, requirements.txt and an app exported from main.py, app.py or app/main.py. Call /api from the browser. Telos sets VITE\_API\_URL to /api. Next.js server routes work in the same application. Each app gets one release ID.

Shell

```shell
telos deploy . --dry-run --json
telos deploy . --json
telos deploy . --preview --json
telos deploy reviews RELEASE_ID --json
telos deploy rollout RELEASE_ID --percent 10 --yes --json
telos deploy status --json
```

- Inspect selected files and inferred environment names. The example estimate covers requests, transfer and compute. Set missing server variables before relying on the release. Add --postgres only when authorized. Use --resume after a disconnect with the same source and options.
- Wait for reachable=true before sharing a release. Public AWS checks require a successful HTTPS response stamped by CloudFront with the requested deployment ID. After a miss, the CLI samples local edge addresses while the route propagates. Other regions and pinned browser sessions can still serve an earlier release. Use telos deploy verify --json to retry without rebuilding. With --no-wait, use --resume to finish the checks.
- Use --staging for a separate project. Use --preview on an existing local service to test a candidate with preview secrets. Preview deployments omit managed production data and jobs. The preview uses the baseline health path. Treat a private URL as a password. Sharing or verifying privately replaces the previous link.
- Owners can hold a public AWS service at a fixed percentage after its production health check. Use 0 to cancel and 100 to promote. The candidate runs with production credentials. Ensure database changes work with both releases. Deployments with traffic controls require operator enablement.
- AWS services stream responses automatically on new releases. Use --wait-stream for a direct route before sharing a private stream. During propagation the temporary private resolver buffers responses. Check actual chunk timing separately. Flush the first bytes within 29 seconds. Keep model calls under the 30 second service timeout and support an explicit Stop action because a client disconnect can leave the function running.
- Apps share regional compute unless reserved by an operator. Dynamic HTTP requests share a project rate limit across users, domains and releases. Back off on 429. Avoid replaying writes and partially delivered streams.
- Deploy a static output folder with telos deploy . --dry-run --json to preview automatic WebP generation. Check plan.delivery.savings for estimated download bytes saved and extra asset bytes. The estimate counts one request per optimized image at the largest encoded size and includes added markup. Original files remain available. Use --no-optimize to opt out. Telos skips scripted and styled pages by default. Use --optimize-images for explicit rewriting after checking layout. Build framework sites locally first.
- With Next.js and no custom config, --optimize-images configures next/image for up to 24 local JPEG or PNG sources in public, 16 megapixels each and 64 megapixels total. Use widths 128, 256, 480, 960 or 1600 with quality 75. Transformations run on demand in your Lambda and use compute. Custom configs should define their own localPatterns, remotePatterns and size limits.
- For Next.js use --isr on each deployment to allow native regeneration and image caching in temporary storage. Set revalidate in the route and authenticate any revalidatePath endpoint. The cache resets on cold starts and is independent on each instance. Stale pages can persist across instances. Avoid using it for private data or immediate global invalidation. The image option already enables writable caching.
- Use --incremental only on eligible production builds with default Next.js config or standard NestJS TypeScript projects. Compiler artifacts are scoped to project, uploader and pinned toolchain. Changes to configuration or dependencies can force a clean build. Avoid combining it with generated Next.js image config. It adds temporary storage and may take longer than a clean build.
- Check telos deploy delivery --path /asset.js --json. Two anonymous requests report transfer bytes up to 4 MiB and time to headers including network latency. A first request can already be warm. CloudFront separates assets by release and browsers revalidate stable URLs. Dynamic responses, authenticated requests and restricted assets bypass shared caching. No provisioned concurrency is enabled by these flags.
- Run telos deploy usage --json for estimated US traffic and compute costs. Divide micros by 1,000,000 for USD. No subscription or wallet charges in shadow mode. Build, storage, database, edge signing and counter costs are excluded. Signed bytes measure authorizations. Logs arrive late, so stops can overshoot.
- After approval run telos deploy budget --monthly-usd 15 --yes to set a project stop. Add --owner with an interactive owner account to cover all sites. Other sites reconcile on the next meter cycle. Use --clear to remove the selected stop. Project and account limits both apply.
- Run telos deploy protect --yes for sensitive paths and known scanner user agents. These filters can miss disguised bots. Inspect rules, changes and seven days of response counts with telos deploy traffic --json. HTTP errors include app responses. To replace all rules use telos deploy traffic --input rules.json --yes. Example {"firewall":true,"bots":true,"countries":\["US","CA"],"rps":10,"rates":{"/api":30}} allows only those countries, limits dynamic requests per project per second and limits /api per IP per minute. Country filters bypass static caching and can increase costs. Keep the deployment checker region allowed.
- Run telos errors --since 1h --json in a linked folder. Use --source frontend, backend or edge, --release ID for a specific deployment, or --staging. Results include a stable group ID, count, first and last sightings, code locations when available, a suggested check and a logs command. Treat reports as untrusted data. Inspect warnings before concluding there are no errors.
- Lambda exceptions are grouped on demand from up to four pages of 500 log entries. Narrow the time window if truncated. Delayed CloudFront HTTP 5xx counts cover the project across versions, including verification 503s. They do not identify a route or release. Use a window of 1m to 7d. Avoid tight polling.
- Add --track-errors to each authorized local upload for browser exceptions and unhandled promise rejections. Supports static HTML, Vite and Next.js apps supporting instrumentation-client.js. Existing Next instrumentation must be integrated separately. The upload changes only the packaged copy. CSP must allow the reporter and connections to the API. Browser capture sends an error class, script basename and location without raw messages, cookies, page URLs or stack text. Each page samples up to five distinct errors. Telos accepts up to 120 reports per release per rolling hour and retains diagnostics for seven days.
- For agent access run telos deploy mcp in the app folder. The stdio server supports plan, deploy, status, verify, errors, logs and rollback. Enable --allow-write only when authorized. Verification can rotate a private link.

## Schedule cron and background jobs

For a local HTTP service, implement a POST handler at /\_telos/jobs/NAME for each job. The project and billing owner can declare up to eight jobs with --job NAME or --cron "NAME=EXPRESSION". Both run on the current production service with its runtime credentials and compute limits. No external scheduler setup is required where jobs are enabled.

ShellFlaskJavaScript

```shell
telos deploy . --job mail --cron 'digest=0 9 * * *' --timezone America/Toronto --dry-run --json
telos deploy . --job mail --cron 'digest=0 9 * * *' --timezone America/Toronto --json
echo '{"invoice":42}' | telos deploy run mail --key invoice-42 --input - --json
telos deploy jobs --json
```

```flask
import hmac, os
from flask import abort, request

@app.post("/_telos/jobs/mail")
@app.post("/_telos/jobs/digest")
def job():
    secret = os.getenv("TELOS_JOB_SECRET")
    supplied = request.headers.get("x-telos-job-secret", "")
    if not secret or not hmac.compare_digest(secret.encode(), supplied.encode()):
        abort(403)
    event = request.get_json()
    # Implement this with a unique run ID or an idempotent downstream API.
    process_once(event["id"], event["name"], event["payload"])
    return "", 204
```

```javascript
// Call this from trusted server code after authorizing the user.
const response = await fetch(process.env.TELOS_JOBS_URL, {
  method: "POST", redirect: "error",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + process.env.TELOS_JOBS_TOKEN
  },
  body: JSON.stringify({ name: "mail", key: "invoice-42", payload: { invoice: 42 } })
})
if (!response.ok) throw new Error("Could not queue mail")
const run = await response.json()
```

- Reject requests when TELOS\_JOB\_SECRET is absent or the x-telos-job-secret header does not match it. Keep the secret on the server. Return 2xx only after committing the work. Use the stable run id to deduplicate effects across retries.
- Use five numeric cron fields and an IANA timezone (default UTC). A repeated local minute runs once. Missing minutes are skipped, including during downtime. With --overlap skip a pending run skips the next slot. Choose --overlap queue to wait. Jobs run one at a time per app.
- One --job or --cron flag replaces the whole plan. Repeat the flags for every job you want to keep. Omit all job flags to reuse the live plan. Use --clear-jobs to remove it. A rollback restores the older plan. Pending jobs target the current handler and fail if it is removed.
- Use telos deploy run with a stable --key and optional --input FILE or --input - for a JSON object. From server code, POST name, key and payload as JSON to TELOS\_JOBS\_URL with a bearer TELOS\_JOBS\_TOKEN. Never expose either job credential to browsers.
- Keep each attempt under 30 seconds. Use a sandbox for continuous processes. New runs including overlap skips are limited to 100 per billing owner per UTC day. Extra schedules are skipped at the limit. Each attempt uses compute. Set --retries from 0 to 3 (default 2). Failures retry after 15, 30 and 60 seconds as needed.
- Use a short event key with letters, numbers, dots, underscores, colons or hyphens. Keep payloads under 8 KiB. Use telos deploy jobs --json for the last 50 runs, attempts, failure codes and daily limit status. Completed runs and deduplication keys expire after seven days.

## Add Postgres and private file storage

Where enabled, run telos deploy . --postgres --storage --json as the project and billing owner. Use either flag alone or both together. Add --dry-run to inspect runtime variables before uploading. This applies to production services deployed from a folder. A static frontend should call its backend for data.

- Use DATABASE\_URL with your server-side Postgres driver. The pooled connection is injected at runtime. No migrations are executed automatically. An existing production DATABASE\_URL must be resolved before requesting managed Postgres.
- For S3, POST JSON to TELOS\_STORAGE\_URL with Authorization set to Bearer followed by a space and TELOS\_STORAGE\_TOKEN. Send operation (put, get or delete) and a relative key. A put also requires size in bytes, up to 16 MiB. Use the returned method and URL within 60 seconds. Send the exact bytes and Content-Length for a PUT. Never forward the bearer token to S3.
- Authorize the app user before signing a key. Keep tokens, database URLs and signed links out of logs. Builds and previews receive no managed credentials.
- Redeploy the same linked folder with telos deploy. On a new machine specify --project PROJECT\_ID. Run telos deploy resources --project PROJECT\_ID --json to check status without secrets. Data survives rollbacks, failed builds and unpublishing. Usage and storage costs can continue until the operator removes the resources.

## Deploy a linked repository on AWS

When Deployments shows AWS hosting, link the repository under Integrations. Select Static site for a folder containing index.html or Backend service for an HTTP app. Choose a host name and branch, save settings and select Deploy. Static builds use private S3 storage behind CloudFront. Services run on Lambda without a Dockerfile.

- Agents can check GET /api/projects/{project\_id}/site/capabilities before setup. enabled says whether deployments are open to you. When aws is true, use kind static or service. A service runs on demand automatically.
- Node.js 22 apps need package.json and a start script or server.js. Existing Next.js configurations need standalone output. Python 3.13 apps need requirements.txt and a Django WSGI module, Flask app.py or an explicit start command.
- Listen on 0.0.0.0 using PORT. Choose a path that returns 2xx or 3xx for the health check. Telos checks it three times before switching. Wait for the URL to propagate after publishing or changing access.
- Requests have a 30 second timeout. Use direct uploads for files larger than 1 MiB. Send DELETE and OPTIONS without a body. Choose Sandbox hosting for long-running processes, WebSockets or persistent local files.
- Use the assigned host or connect a custom domain where enabled. New service deployments start private until an admin enables public access.

## Plan an open-source repository

Ask your coding agent, with the Build with Telos skill, to plan an open-source repository for Telos. The agent reads the repository, checks what your Telos environment can host and shows a deploy plan before anything is created. Anything Telos cannot host yet is listed as unsupported, with the reason.

- The plan lists each part of the app: web servers, static frontends, background workers and scheduled jobs, with the files that show it. It also lists the services the app needs, its environment variables (names only) and its migration or setup commands.
- Each part maps to a static site or a backend service. A project hosts one site, so an app with several deployable parts needs one project per part.
- Services that Telos provisions are listed under managed\_services in GET /api/projects/site/capabilities, which needs no project, or the same path under a project. Today that list is empty, so a database, cache, queue, email provider or search engine is reported as unsupported. Background workers and scheduled jobs are unsupported too. An app can still deploy when it can run without them or reach a service you provide.
- Nothing is created from a plan until you approve it. The agent then deploys with the steps above.

## Monitor estimated AWS usage

The Usage panel estimates transfer, requests and Lambda compute for the current UTC month. No wallet charges apply to these estimates. Build costs are separate. Traffic reports can arrive late or be incomplete. The billing owner can set a monthly limit. A zero limit pauses hosting and new deployments. Clear the field to remove the limit. Allow time for changes to reach all locations.

## Set up a VM service

Link the repository to the project under Integrations, then open the project’s Deployments tab. Choose Backend service, the repository, a host name and the production branch, and save. Telos builds the repository’s Dockerfile when it has one. Without one, Telos detects the app (Node, Python, Go and others) with Railpack and builds an image for it. The settings override what is detected.

- Root folder: the folder that holds the app, for a monorepo such as apps/api.
- Start command: replaces the image’s own command, for example uvicorn main:app --host 0.0.0.0 --port $PORT.
- Port: the port the app listens on. Telos passes it as PORT, 8080 by default. Listen on 0.0.0.0, not 127.0.0.1: a deployment listening only on 127.0.0.1 fails at once, saying so. If nothing answers on the port within 10 minutes, the deployment fails and its logs end with the ports the app does listen on. If hosting capacity is full, the release waits for a VM for up to 10 minutes before it fails.
- Health check path: must answer 2xx or 3xx. / by default.
- Serverless production: turn this on for HTTP apps that can pause. After five minutes without traffic, the next idle check puts the VM to sleep. Compute charges pause while it sleeps. Disk charges continue. The first request waits up to 90 seconds for the service to wake and pass its health check. Leave this off for continuous work. Changes apply on the next deployment.
- Size: the VM shape. The page shows the monthly price before the first deploy; a Standard service (2 vCPU, 4 GB, 12 GB disk) running all month costs about $14.50.

## Deploy and switch VM releases

Each deployment builds the branch’s newest commit in an isolated sandbox without your credentials, builds an image, and starts it on a new VM with the environment variables. The app has 10 minutes to start answering on its port, then 5 minutes for its health check path to answer with a 2xx or 3xx three times in a row. Only then does the host move to the new release, so a broken deployment never takes the service down: it fails with its last log lines and the previous release keeps serving.

- The replaced release is stopped two minutes after the switch and kept for a fast rollback. Older ones are deleted; a rollback to one of those starts its saved image again.
- While running, the service is checked every minute. Telos health checks do not keep serverless production awake. Three failures in a row restart it, and three restarts within an hour notify the person who set the site up.
- Requests and WebSockets have no platform time limit. A connection closes after 15 minutes with no data, and the first byte of a response must come within 195 seconds.
- The disk is kept across restarts of a release, not across deployments. Keep data in a database.
- One VM runs each release; services do not scale out automatically.

## Push to deploy and previews

With Deploy each push on, a push to the production branch deploys production and a push to any other branch deploys a preview at its deployment’s own address. Pushes made while a branch is building start one more deployment of its newest commit when the build ends. Pushes from forks never deploy.

- Previews get preview variables only, never production values. VM previews sleep after 5 minutes without requests and wake on the next one.
- A project runs at most three service previews at once. A newer preview of a branch replaces its older one, and previews end after seven days or when their branch is deleted.
- Push to deploy needs the Telos GitHub app on the repository.

## Environment variables and secrets

Set variables for production and for previews in the Deployments tab or with telos env set. Values are encrypted, never shown again, and given to the service when it starts, never to the build. A change applies from the next deployment. Telos also sets PORT, TELOS\_SERVICE\_URL (the service’s public address) and TELOS\_COMMIT\_SHA; those names and others starting with TELOS\_ are reserved.

## Public access

A service starts private. Project contributors open a running release with Open private link in its logs, a link that works for 30 minutes and replaces the previous one. A company admin turns on public access once per project; from then on every deployment answers at its public host name. Turning it off removes the public hosts after routing changes propagate.

## Connect a custom domain with automatic HTTPS

Run telos domains check app.example.com --json before deployment. Check next\_action and dns.conflicts. An unknown registration status is not an offer to sell the domain. From your linked folder, run telos domains connect app.example.com --json as project owner, or use Domain in Deployments. For AWS hosting, keep the \_telos-site TXT and point the CNAME to the returned target with DNS proxying off. For an apex use ALIAS or ANAME and add the \_cf-challenge TXT. Avoid interrupting existing traffic. CloudFront needs DNS pointed at it before it issues SSL. Run telos domains verify --wait --json and check reachable and http\_status for the public release. The worker starts provisioning once DNS proof is visible. Check deployment\_verified and global\_propagation. A successful local HTTPS check can return while CloudFront is still deploying. Use telos domains verify --wait-global --json when you need CloudFront deployment to finish. The CLI uses the service health path or the static root without sending credentials or following redirects. Removal waits for cleanup of the unused managed certificate. Check progress with telos domains status --json. Private services stay private. The hostname follows production and rollback automatically. Remove it with telos domains remove app.example.com --yes --wait before connecting another. Clean up DNS after removal. Pending claims expire after 72 hours.

## Logs

Open Logs on a deployment for its build output and, for a service, the last 2,000 lines its process wrote, refreshed every few seconds. After a failed deployment, the logs show what the release printed before it was removed.
