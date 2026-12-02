# Count: one place to review the deployed system

This folder collects the Count architecture, the code that defines it, and the checks we actually performed. It is a learning snapshot assembled on November 4, 2026 from the repository and prior verified project notes. Cloud settings can change; the last infrastructure verification described here was November 2.

## Start here

1. Open [count-architecture.html](count-architecture.html) for the visual map of the public request, image publication, and DNS/certificate upkeep. This is an updated copy of the earlier local diagram; its Lambda alert note now reflects the SNS notification work.
2. Read [how-count-works.md](how-count-works.md) for the whole path from `GET /count` to the running ECS task, with links to the actual code.
3. Read [deployment-and-operations.md](deployment-and-operations.md) for the separate CI, Terraform, DNS, certificate, and alarm flows.
4. Read [what-we-verified.md](what-we-verified.md) for dated observations, limits, and the next learning step.

There is no video in this folder: we did not find or verify one during this work. The diagram above is the visual artifact included here. Gene's [Miro Count roadmap](https://miro.com/app/board/uXjVETtnpCs=/) is an additional external learning aid, not a file in this folder.

## One-minute explanation

Count is a NestJS API. A visitor reaches it through Cloudflare, which proxies HTTPS to one Count container in an ECS task running on Fargate in AWS Ohio. The ECS service targets one task. The counter is stored in that process's memory, so a task replacement resets it. GitHub Actions tests and builds code and publishes a commit-tagged Docker image to ECR on a `master` push. Publishing does not change the ECS service's selected image: Terraform must select and apply a new image URI. Terraform configuration is in this repository; HCP Terraform stores the state, while plans and applies run locally. Two Lambdas maintain the Cloudflare A record and TLS certificate material. Their CloudWatch error alarms notify through AWS SNS email.

## Scope and privacy

These notes contain architecture and repository links only. They intentionally omit notification addresses, credentials, Terraform state, private backups, and token values. The copied diagram contains no account identifiers or secret values. Nothing in this folder applies or deploys infrastructure.
