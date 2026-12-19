# Movya Scout plugins

Connect local AI clients to [Movya Scout](https://scout.movya.net) using your
named Movya Google Workspace account. Installing a plugin grants no data access.

## Available tools

The full profile provides these tools within your current membership and grant.

| Access | Tools |
|---|---|
| Read | `scout_whoami`, `scout_list_companies`, `scout_get_company`, `scout_list_signals`, `scout_list_people`, `scout_get_person`, `scout_list_opportunities`, `scout_list_opportunity_lists`, `scout_list_datasets`, `scout_get_dataset`, `scout_list_tags` |
| Write (editor) | `scout_create_company`, `scout_update_company`, `scout_create_signal`, `scout_update_signal`, `scout_create_person`, `scout_update_person`, `scout_create_opportunity`, `scout_update_opportunity`, `scout_create_opportunity_list`, `scout_update_opportunity_list`, `scout_create_dataset`, `scout_update_dataset`, `scout_add_tag`, `scout_remove_tag` |
| Agents (editor read) | `scout_list_agents`, `scout_get_agent`, `scout_agent_activity`, `scout_get_agent_run` |
| Agents (Editor and Admin write) | `scout_save_agent_draft`, `scout_publish_agent`, `scout_archive_agent` |

Search companies before creating a record; subsidiaries may share a domain.
Signals require a source URL and explicit company attribution. Writes use stable
operation IDs for retries and updates check the current record version. Human
decisions stay in Scout web: approving companies and closing, reopening, moving or approving
opportunities, granting scopes without a publish, schedules and members. Nothing is deleted.
A successful tool call, rather than installation alone, verifies access.

## Scout work (Workload)

The **scout-work** skill does one finite pass of the work your team assigned in the Scout
Workload page, using your own AI subscription. It reserves a few items, runs each as the
Scout agent it names, records sourced results and stops. Scout does not run a model for it.
Write access is required. Codex and Claude list it as **movya-scout:scout-work**; in Claude Code you can also enter
**/movya-scout:scout-work**, and in Codex ask for the skill by name. To repeat it, schedule your own
non-interactive start, for example `claude -p "Use the movya-scout:scout-work skill to do one pass of Scout work."`
or the same prompt with `codex exec`, signed in with your subscription, not an API key.
Each start does one pass and ends.
In Pi, enter `/skill:scout-work` or use `pi -p "/skill:scout-work"` for one non-interactive pass.

Version 0.4.5 rotates inspection inputs across runs and supports `has_signals: true`
for company assignments requiring existing evidence. Version 0.4.4 introduced inspection
reservations separately from research. An inspection claim
records only claim/run evidence; finish it with empty details. It changes no upstream
research freshness or business state and grants no record write permission.
After a required operation returns `permission_denied` (including `machine_access_denied`),
the skill stops the pass, finishes the active run failed when authorized and returns only
this pass's unstarted items reserved by the current member. Items assigned to other agents
are returned without declaring those agents denied. Cleanup failures are reported with
lease/reconciliation recovery left pending. Profiles and alternate writers cannot bypass
the denial. The same shared skill is distributed to Codex, Claude and Pi; packaging checks
verify its instructions, while actual model compliance needs separate local qualification.

## Codex

In the desktop plugin interface, add a marketplace from repository
**movya-oy/movya-scout-plugins**, then install **Movya Scout** and complete Connect.
The CLI equivalent is:

```sh
codex plugin marketplace add movya-oy/movya-scout-plugins
codex plugin add movya-scout@movya-scout
```

If authentication was not completed during installation, start an interactive
Codex session and use its MCP controls:

```sh
/mcp
/mcp login <server-name-shown-in-the-session>
```

Start a new chat with the plugin enabled and ask: **Check my Scout identity and
agent permissions.** Plugin support depends on the client version and workspace
settings. Ordinary ChatGPT web chat does not install a local CLI plugin.
For plugin-provided servers, the standalone `codex mcp login` command may report
that the server is not found; use the active session or desktop Connect instead.
Enter `/mcp` in Codex's own composer, not PowerShell and not a request for the
agent to run a terminal command. `movya-scout@movya-scout` is the plugin's install
identifier; use the MCP server name displayed by the active session for sign-in.

If an older install does not show Scout under `/mcp`, update the marketplace and
plugin, then start a new session:

```sh
codex plugin marketplace upgrade movya-scout
codex plugin add movya-scout@movya-scout
```

Version 0.1.2 fixes a portable MCP field that Codex 0.175 rejected. OAuth settings
are discovered from the authenticated server; no credentials belong in the package.

Versions 0.4.2 and later select the full authorized catalog, including record and agent tools.
Signed-in Codex CLI 0.178.0 can hide workload tools because its plugin tool descriptions and schemas
exceed a combined byte budget. The deployed server-metadata correction passes signed-in full/work/full
discovery at 53/29/53 tools. Editor and public-install qualification remain release checks.
Version 0.4.1 used a reduced catalog after an earlier missing-tool incident whose exact cause remains unresolved.

If workload tools are missing, stop before reserving work. Switch the active Scout connection
to `https://scout.movya.net/mcp?profile=work`, keeping one connection active and both plugin
skills installed. Start a fresh session, sign in if prompted and check `scout_whoami`, workload
tool discovery and the `movya-scout:scout-work` skill. Follow the general Scout skill's reduced
connection instructions. Restore `https://scout.movya.net/mcp` for record or agent management.

## Pi

Version 0.4.3 adds a Pi package. Use Pi 1.10 or newer with its native MCP support and Git installed:

Local Pi package loading and full → work → full discovery passed at 53/29/53 tools.
Live Pi OAuth sign-in and authenticated profile switching remain unverified; that test was paused before this release.

```sh
pi install git:github.com/movya-oy/movya-scout-plugins
pi
```

Inside Pi, enter `/mcp login movya-scout`, or select Scout under `/mcp` and choose Sign in.
Complete Google sign-in and Scout consent, then ask **Check my Scout identity and agent permissions.**
Use `/skill:movya-scout` for the general skill and `/skill:scout-work` for one finite workload pass.

The package's small extension registers only Scout's application MCP through Pi's native connection,
OAuth and codemode support. It contains no credentials, hooks or dependencies to install.
The standalone `pi mcp` shell commands do not load package extensions, so use the commands inside Pi for this connection.
No third-party MCP bridge is required. If an older extension replaces Pi's built-in `/mcp`, use native MCP support for this package.

An existing `movya-scout` entry in your user or trusted project `mcp.json` overrides the package's registration.
Remove only an old Scout entry if you want the package default; preserve all other servers.
For the work fallback, keep the package and both skills installed, and set a manual `movya-scout` entry's URL to
`https://scout.movya.net/mcp?profile=work`. Run `/reload`, sign in if prompted and verify identity and workload discovery.
To return to full, remove that manual Scout override or restore its URL to `https://scout.movya.net/mcp`, then `/reload`.
Pi stores OAuth credentials itself; switching URLs can require another consent.

Update an unpinned Git install with `pi update --extensions`, then start a fresh session or `/reload`.
See Pi's [package guide](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md)
and [native MCP guide](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/mcp.md).

## Claude Code

```sh
claude plugin marketplace add movya-oy/movya-scout-plugins
claude plugin install movya-scout@movya-scout --scope user
```

Start Claude Code, use **/mcp**, select the plugin's Scout server and choose
**Authenticate**. Ask it to call **scout_whoami** after sign-in.

## Claude desktop

Where marketplace plugins are supported, use **Customize → Plugins → Add → Add
marketplace → Add from a repository**, enter **movya-oy/movya-scout-plugins**, then
add Movya Scout. Connect its MCP server and sign in. Workspace policy and client
version may affect availability. The Claude Code package is in `plugins/`; the
Codex package, including its portable manifest, is in `codex/`.

## Moving an existing installation to Movya

If you installed Scout before the repository moved to the Movya organization,
replace the saved marketplace source using the commands for your client below.
Run them one at a time in a terminal (Windows PowerShell, macOS or Linux).
For a first installation, use the install commands above instead.

Codex CLI:

```sh
codex plugin remove movya-scout@movya-scout
codex plugin marketplace remove movya-scout
codex plugin marketplace add movya-oy/movya-scout-plugins
codex plugin add movya-scout@movya-scout
```

Claude Code, for a user installation:

```sh
claude plugin uninstall movya-scout@movya-scout --scope user
claude plugin marketplace remove movya-scout --scope user
claude plugin marketplace add movya-oy/movya-scout-plugins --scope user
claude plugin install movya-scout@movya-scout --scope user
```

For a Claude project or local installation, replace `--scope user` throughout
with `--scope project` or `--scope local` and run from that project.

In a desktop plugin interface, uninstall Movya Scout, remove its previous
marketplace source, add `movya-oy/movya-scout-plugins`, then reinstall Movya Scout.
Codex desktop may already reflect changes made with the Codex CLI; check its
plugin list first. Restart your client, choose Connect if prompted and ask it to
check your Scout identity and agent permissions. The plugin identifier stays
`movya-scout@movya-scout` and the MCP address stays `https://scout.movya.net/mcp`.

## Google sign-in and permissions

Complete Google sign-in in your browser. The Scout consent page shows the
requesting client and its callback destination. Client names are supplied by their
registrants; inspect the destination too. Choose **read** initially, or
**read/write** when your task requires it and your membership permits it.
Agent grants never include human approval or member administration, including
for users with an admin member role. No API key, Google client secret or database
credential needs to be copied into an AI client.

An administrator must provision your named account first. Being an employee or
having a `movya.fi` email alone does not grant access. You can revoke a client's
grant from the Scout web application; the next tool request checks the live grant.

## Other MCP clients

Use **Streamable HTTP** with server name **movya-scout** and URL:

```text
https://scout.movya.net/mcp
```

Use the client's OAuth flow with its own registration. Do not reuse the Scout web
client ID. The server advertises its authorization server automatically.
Remove an old manual Scout entry before enabling the plugin to avoid duplicate
connections, while preserving other MCP servers. Removing a local plugin may
leave an OAuth grant active; revoke it in Scout when ending access.

## What is public

This repository contains connection metadata, a small Pi extension that registers the application MCP, installation guidance, two usage
skills (general connection and one-pass Scout work) and the package licence. Private prospect records, membership lists,
application source, database management tools and credentials are not bundled.
Private data is retrieved through authenticated application tools when available.

MIT applies to this package only and grants no rights to private Scout data or
Movya trademarks. Report installation issues through this repository without
including access tokens, secrets or private business data.
