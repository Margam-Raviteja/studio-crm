# Checkpoint — `ckpt-2026-12-04-aws-infra-hardening`

Created: **2026-12-04**
Baseline commit (pre-change state): **`f19c043`** — *style: switch amber/yellow accents to sky/light-blue across all views*
Scope: AWS deployment hardening (code review fixes 1–4)

This checkpoint holds a byte-for-byte copy of both sides of the change so you can roll back **or**
re-apply without touching git history.

```
.checkpoints/ckpt-2026-12-04-aws-infra-hardening/
├── MANIFEST.md          ← this file
├── before/              ← files exactly as they were at f19c043
├── before.sha256        ← integrity checksums for before/
├── after/               ← files exactly as they are now (uncommitted working tree)
└── after.sha256         ← integrity checksums for after/
```

## Files covered

| File | Baseline (`f19c043`) | Now | Change |
| --- | --- | --- | --- |
| `README.md` | `02336ff4…` | `05528f22…` | modified — CI/CD variables section + checkpoint key |
| `aws/cloudformation-s3-cloudfront.yaml` | `a6478416…` | `3ddd27ce…` | modified — security headers, bucket durability, `/api/*` guard |
| `aws/deploy.mjs` | `17d43d6a…` | `c829d937…` | modified — cache-control, concurrency, waiter, stack detection |
| `aws/github-actions-deploy.yml` | `fbc14f5b…` | *(deleted)* | **deleted** — was never picked up by GitHub |
| `.github/workflows/deploy.yml` | *(did not exist)* | `4aec011a…` | **created** — real workflow + OIDC |

> Updated 2026-12-04: bumped `actions/checkout@v4`→`@v7`, `actions/setup-node@v4`→`@v7`,
> `aws-actions/configure-aws-credentials@v4`→`@v6` to clear the Node 20 deprecation warning on CI
> runners. `after/` and `after.sha256` were refreshed alongside this change.

Full SHA-256 values live in `before.sha256` / `after.sha256`.

### Round-trip verified

Tested on 2026-12-04 in a throwaway clone of `f19c043`:

- applying `after/` reproduced exactly `M README.md`, `M aws/cloudformation-s3-cloudfront.yaml`,
  `M aws/deploy.mjs`, `D aws/github-actions-deploy.yml`, `?? .github/`
- restoring `before/` produced an **empty `git status`** (byte-exact revert)

## Revert everything to the pre-change state

```bash
cd ~/studio-crm
CKPT=.checkpoints/ckpt-2026-12-04-aws-infra-hardening

rsync -a "$CKPT/before/" ./
rm -f .github/workflows/deploy.yml
rmdir .github/workflows .github 2>/dev/null

# verify
cd "$CKPT" && shasum -a 256 -c before.sha256
```

The `rsync` restores `README.md`, both original `aws/` files and brings back
`aws/github-actions-deploy.yml`. The `rm` removes the newly created workflow (it did not exist in the
baseline). `rsync` is intentionally used **without `--delete`** so it never removes unrelated files
such as `src/` or `node_modules/`.

## Re-apply the hardened state

```bash
cd ~/studio-crm
CKPT=.checkpoints/ckpt-2026-12-04-aws-infra-hardening

rsync -a "$CKPT/after/" ./
rm -f aws/github-actions-deploy.yml

cd "$CKPT" && shasum -a 256 -c after.sha256
```

## Roll back with git instead (equivalent for committed history)

The baseline commit already contains the originals, so this also works from a clean clone:

```bash
git checkout f19c043 -- README.md aws/cloudformation-s3-cloudfront.yaml \
  aws/deploy.mjs aws/github-actions-deploy.yml
rm -f .github/workflows/deploy.yml
```

## Notes

- Verify integrity any time with `cd $CKPT && shasum -a 256 -c before.sha256` (or `after.sha256`).
- If you delete this directory, revert is still possible via the `git checkout f19c043 -- …` command
  above, **provided `f19c043` has not been rewritten or garbage-collected**.
- Rolling back the CloudFormation template does **not** roll back live AWS resources. A subsequent
  `npm run deploy:aws` would apply the old template (removing the security headers policy and the
  `/api/*` guard). The bucket is now `DeletionPolicy: Retain` + versioned, so data is not destroyed
  by stack churn.
