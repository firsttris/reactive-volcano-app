---
description: >-
  How the app and its documentation reach GitHub Pages and Docker Hub: versioning, releasing and secrets.
---

# Releases & deployment

A push to `main` updates the hosted app and the documentation on GitHub Pages; a tag `vX.Y.Z` publishes a
Docker image.

## Cutting a release

Either way creates the tag:

- **Without a checkout**: *Actions → Bump version → Run workflow* with patch, minor or major
  ([`bump.yml`](https://github.com/firsttris/reactive-volcano-app/blob/main/.github/workflows/bump.yml),
  the shared [`bump-version`](https://github.com/firsttris/workflows#bump-version)). It commits
  `Release vX.Y.Z` on `main`, tags it and starts the release workflow.
- **On a checkout**:

```bash
git checkout main && git pull
bun run release:minor     # or release:patch / release:major
```

`bun pm version` bumps `package.json`, commits and tags; the `postversion` script pushes both.

## Versioning

[Semantic Versioning](https://semver.org/) in `package.json`:

- **patch**: fixes, translations, documentation-visible tweaks,
- **minor**: new features or device support,
- **major**: breaks something for users, such as a dropped device or a new workflow file format.

## Checklist

Before tagging:

- [ ] `bun run typecheck && bun run lint && bun run test && bun run test:e2e` pass
- [ ] tested on a real device per changed family ([checklist](testing.md#testing-on-a-real-device))
- [ ] screenshots updated if the UI changed (`bun run screenshots`)
- [ ] README feature table and docs updated
- [ ] both translations complete (the i18n test enforces this)

## GitHub Pages

| | |
|---|---|
| URL | https://firsttris.github.io/reactive-volcano-app/ |
| Workflow | [`.github/workflows/build.yml`](https://github.com/firsttris/reactive-volcano-app/blob/main/.github/workflows/build.yml) |
| Trigger | push to `main` (not for changes to only the README files, `CONTRIBUTING.md` or `LICENSE`), or by hand; pull requests check without deploying |
| Build | `bun run build`, base `/reactive-volcano-app/` |
| SPA fallback | `dist/index.html` copied to `dist/404.html`, so deep links survive a reload |
| Documentation | https://firsttris.github.io/reactive-volcano-app/docs/, built from `docs/` in `website/`, copied to `dist/docs/` |

- Tests and the documentation build must pass first
  ([Continuous integration](testing.md#continuous-integration)).
- Pages needs *GitHub Actions* as source (*Settings → Pages*).
- Users get the new version the next time they open the app. The service worker leaves `/docs/` alone
  (`navigateFallbackDenylist` in `vite.config.ts`).
- Link files outside `docs/` (such as the `Dockerfile`) with their full GitHub URL; CI fails on a relative
  `../` link.

## What the release workflow does

[`release.yml`](https://github.com/firsttris/reactive-volcano-app/blob/main/.github/workflows/release.yml)
runs on tags `v*`: the checks of
[`build.yml`](https://github.com/firsttris/reactive-volcano-app/blob/main/.github/workflows/build.yml), then
the shared [`docker-release`](https://github.com/firsttris/workflows) workflow.

```mermaid
flowchart LR
  T["tag vX.Y.Z"] --> C{"tag matches<br/>package.json?"}
  C -- no --> F["fail"]
  C -- yes --> B["build image<br/>linux/amd64 + linux/arm64"]
  B --> P["push :X.Y.Z, :X.Y, :latest"]
  P --> H["update Docker Hub description<br/>from README.md"]
  H --> R["create GitHub release"]
```

- The checks are skipped when `build.yml` on `main` already passed for the code, as for a version bump
  ([`tested-on-main`](https://github.com/firsttris/workflows#tested-on-main)).
- The image is built from the
  [`Dockerfile`](https://github.com/firsttris/reactive-volcano-app/blob/main/Dockerfile).
- The Docker Hub description is `README.md` with absolute links; the short one is set in `release.yml`
  (max. 100 characters).

## Edge images

*Actions → Release → Run workflow* on `main` publishes the image as `:edge` without a release, to try a
container build before tagging.

## Required secrets

| Secret | Purpose |
|---|---|
| `DOCKER_PAT` | Docker Hub token with write access for user `tristanteu`, set in the repository or organization settings |

The GitHub release uses the workflow's `GITHUB_TOKEN` (`contents: write`).
