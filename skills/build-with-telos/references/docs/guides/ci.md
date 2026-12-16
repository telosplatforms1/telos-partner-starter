<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# CI runners

Run GitHub Actions jobs on fresh Telos machines. Connect a GitHub organization once, then change runs-on in a workflow. Availability depends on your Telos deployment.

Source: [/docs/ci](https://app.telosplatforms.com/docs/ci).

## Connect a GitHub organization

Open Platform → CI runners and choose Connect a GitHub organization. GitHub asks you to install the Telos app on an organization: choose All repositories, because the organization’s runners are open to every repository. Telos CI works with organizations, not personal accounts, and an owner of the organization must connect it.

- The app asks for read access to Actions, metadata and organization members, and for permission to register self-hosted runners in the organization.
- Runners have open internet access, so a company sandbox policy that requires managed access or blocks hosts keeps them from starting.
- Jobs are billed to the Telos account that connected the organization. Only that account can open a job’s machine.
- To disconnect, uninstall the Telos app in the organization’s GitHub settings. Telos then deletes any runner it started for that organization.

## Run a job on Telos

Set runs-on to telos-standard. Each job gets a new Linux machine with 4 vCPUs, 8 GB of memory, and 40 GB of disk, with Docker and sudo. The machine is deleted when the job ends.

yaml

```yaml
jobs:
  test:
    runs-on: telos-standard
    steps:
      - uses: actions/checkout@v4
      - run: make test
```

- Jobs that need a machine wait in GitHub’s queue until one starts, usually within a minute or two.
- actions/cache works as it does on GitHub-hosted runners: the cache is stored by GitHub.
- Machines are x64 Linux only. A job can run for up to 6 hours.

## How jobs are billed

A job is billed from the moment it starts to the moment it finishes, rounded up to a whole minute, with a minimum of one minute. Time spent waiting in the queue and starting the machine is free. Charges come from your Telos credit and appear under CI runners in Usage and Billing.

- Jobs that run for longer than 5 minutes are billed as they run, so the balance stays current.
- With no credit left, new jobs wait in the queue and running jobs are stopped.
- Each account runs a limited number of jobs at once; further jobs wait until a machine is free.

## Run Claude Code or Codex in a job

A job can run a coding agent with your own Claude subscription, a ChatGPT access token, or an API key. The credential lives in the repository’s GitHub secrets, where GitHub hands it to the job; Telos never stores or relays it. In a terminal, telos ci agent connect saves the secret with the GitHub CLI and prints a workflow job to copy.

Shellyaml

```shell
telos ci agent connect claude --credential subscription
```

```yaml
jobs:
  claude:
    runs-on: telos-standard
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@v4
      - uses: anthropics/claude-code-action@v1
        with:
          claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          github_token: ${{ github.token }}
          prompt: Review this pull request.
```

- Claude: run claude setup-token (Pro, Max, Team or Enterprise) and save the token it prints as CLAUDE\_CODE\_OAUTH\_TOKEN, or save an Anthropic API key as ANTHROPIC\_API\_KEY and pass it as anthropic\_api\_key.
- Codex: save an OpenAI API key as OPENAI\_API\_KEY for openai/codex-action, or a ChatGPT access token (Business or Enterprise, created in the ChatGPT admin console) as CODEX\_ACCESS\_TOKEN, sign in with printenv CODEX\_ACCESS\_TOKEN | codex login --with-access-token, then run codex exec. A copied ChatGPT login is not supported, because each job starts on a fresh machine that cannot keep its refreshed tokens.
- Without the terminal: add the secret in the repository’s Settings → Secrets and variables → Actions, under the same name.
- A subscription or access token spends one person’s plan: anyone who can change a workflow in the repository can use it. Pull requests from forks get no secrets.
- Usage limits and expired tokens are reported by the agent in the job log. telos ci agent status shows which secrets a repository has.

## Debug a failed job

Add telos-debug to runs-on. When such a job fails, its machine stays up for 30 minutes so you can open a terminal on it from the job list in Platform → CI runners. Those 30 minutes are billed at the same rate as the job.

yaml

```yaml
runs-on: [telos-standard, telos-debug]
```

Note: Running jobs

You can also open the machine of a job that is still running, to watch it or check its resource use.
