# Count agent instructions — draft template

This is a review template, not an active `AGENTS.md`. Gene decides whether to adopt it.

## Before work

- Inspect the branch, working tree, relevant instructions, CI workflow, and any affected deployed resources. Preserve existing user changes and untracked files.
- Explain the intended work and any unfamiliar commands in plain language. For hands-on learning, let Gene take manageable steps and explain the real code as we go.
- Check whether the deployed application corresponds to the reviewed source. Report uncertainty or drift; never assume an image proves its source was committed.

## Code and deployment workflow

1. Make scoped changes on a feature branch and run the relevant local checks.
2. Commit intended changes, push the branch, and open a pull request to the project's main branch. Describe the change and validation.
3. Verify required CI checks on the exact PR commit and obtain required review and Gene's approval before merging.
4. After merge, verify the GitHub Actions run for the resulting main-branch commit succeeds and publishes the image to ECR. Record the commit, CI run, image tag, and immutable digest. A PR build does not itself publish the image.
5. Prepare a Terraform plan selecting that CI-published image. Review migrations, secret handling, impact, and rollback. Obtain Gene's approval for the concrete plan before applying deployment changes.
6. Verify the ECS rollout, relevant application behavior, and the running image digest against the CI-published digest. Report the evidence and any gaps.

Do not push application images directly from a workstation or bypass the pull request, CI, or deployment steps. If a step is blocked, stop that step, explain the blocker, and present a specific alternative for Gene's explicit approval before any exception.

## Safety and scope

- Keep passwords, tokens, environment files, Terraform state, and unrelated user files out of commits, container images, and reports.
- Distinguish local checks, CI checks, image publication, infrastructure changes, and live verification; do not claim one proves another.
- Preserve the existing behavior unless the task authorizes a change. In particular, inspect the counter's actual request behavior before issuing requests that could increment it.
- Do not deploy, merge, modify live infrastructure, or change the process merely because an earlier stage succeeded.

## Current reconciliation

The existing deployed Count/RDS image was built and pushed outside GitHub Actions. The corresponding local work must be reviewed and preserved, then reconciled through the approved pull request and CI process. Do not claim that the live image matches reviewed source without digest and provenance evidence.
