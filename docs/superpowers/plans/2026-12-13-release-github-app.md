# Releases from a GitHub App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Releases and source snapshots in getkipple/kipple are made by an org-owned GitHub App, not by the owner's personal token, so the public release page no longer shows a personal account.

**Architecture:** Both workflows mint a short-lived installation token with `actions/create-github-app-token` (pinned to v3.4.0 by SHA), scoped to the one target repository with Contents write, and use it everywhere `PUBLIC_REPO_TOKEN` was used. Same-repository releases keep using `GITHUB_TOKEN`.

**Tech Stack:** GitHub Actions YAML, bash.

**Spec (short design, approved in the thread):** GitHub App in org getkipple (Contents read/write, installed only on getkipple/kipple, webhook off). Client ID in Actions variable `RELEASE_APP_CLIENT_ID` (not secret), private key in secret `RELEASE_APP_KEY`. Already published v0.1.18 stays as is. Approaches considered: (1) keep a PAT but from a bot account: needs a second GitHub account, against GitHub ToS for free accounts; (2) GitHub App: no person on the release, token lives one hour and is scoped to one repo — chosen; (3) GITHUB_TOKEN: cannot write to another repository.

## Global Constraints
- Workflows stay manual (workflow_dispatch); nothing triggers a release.
- No token in URLs, logs or .git/config (publish-source.sh already sends it as a masked header).
- Errors name what is missing: the variable, the secret, or the App installation.

## Review Focus
- App secrets missing while RELEASE_REPO is set: fail before building with a clear error.
- App not installed on the target repository: the token step fails with the repo name.
- Build longer than the token's 1 hour lifetime: upload fails loudly (runs take 7–20 min today).
- RELEASE_REPO empty: no App step runs, release goes to this repository with GITHUB_TOKEN as before.
- publish-release with a repo outside the App installation: token step fails.

---

### Task 1: release.yml
**Files:** Modify `.github/workflows/release.yml`
- [ ] Split "Publish the source": a "Release target" step outputs owner/name/public and fails when public and `vars.RELEASE_APP_CLIENT_ID` or `secrets.RELEASE_APP_KEY` is empty.
- [ ] Add `id: app-token` step (`if: steps.target.outputs.public == 'true'`) with client-id, private-key, owner, repositories, permission-contents: write.
- [ ] Replace each `secrets.PUBLIC_REPO_TOKEN` with `steps.app-token.outputs.token`.
- [ ] Verify: `actionlint` clean; `grep PUBLIC_REPO_TOKEN` shows only the script's env name.

### Task 2: publish-release.yml
**Files:** Modify `.github/workflows/publish-release.yml`
- [ ] "Check inputs" also exports OWNER/NAME and fails without the App variable/secret; add the same app-token step; use its token in both places.
- [ ] Verify: `actionlint` clean.

### Task 3: docs
**Files:** Modify `scripts/publish-source.sh` (error text), `CLAUDE.md` (public home paragraph).
- [ ] Describe the App setup and the variable/secret names; say PUBLIC_REPO_TOKEN can be deleted once a release went out through the App.
