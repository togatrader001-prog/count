# Deployment and operations

## Code to image to running task

[GitHub Actions](../.github/workflows/ci.yml) runs unit tests, endpoint tests, an application build, and a Docker build on pushes and pull requests. On a push to `master`, it uses GitHub OIDC for temporary AWS credentials, signs in to ECR, tags the image with the commit SHA, and pushes it to the private ECR repository.

That workflow does **not** update the ECS service. To deploy a newly published image, choose its commit-tagged URI as Terraform's `image_uri`, review a plan, and apply. The task definition then points to the chosen image, and the service deploys that task definition. The two November 2 Terraform commits each passed CI and published an image; neither image was selected for ECS deployment by those CI runs.

The Lambda source files are also versioned, but the workflow does not build or deploy their ZIP packages. A changed handler needs a rebuilt ZIP and a reviewed Terraform apply before AWS uses it.

## Terraform configuration and state

[Terraform `main.tf`](../terraform/main.tf) defines the cluster, task definition, service, log group, security group, and HCP cloud workspace. [Terraform `domain.tf`](../terraform/domain.tf) defines the certificate, Secrets Manager TLS secret, DNS and certificate Lambdas, EventBridge triggers, CloudWatch alarms, and SNS notification topic and subscription. [Terraform's README](../terraform/README.md) holds deployment and recovery instructions.

Dom's shorthand is useful: infrastructure as code says **what should be**; Terraform state records **what Terraform currently tracks**. The authoritative Count state is in HCP Terraform's `TrendPointLLC/count-production` workspace. The workspace uses Local execution: Terraform plan and apply run on Gene's computer and synchronize state with HCP. It is not an automatic deployment pipeline. The November 2 migration copied existing state to HCP and a plan showed no AWS changes.

## Certificate and DNS upkeep

Cloudflare is the public DNS/proxy. Its Full (strict) mode checks the origin's public ACM certificate. [The certificate Lambda](../terraform/functions/certificate_renewal/handler.py) exports certificate material into an AWS Secrets Manager TLS bundle and starts an ECS deployment when material changes. An ACM renewal event invokes it; a daily check looks for approaching expiry. The initial export path was observed, but a natural future renewal has not yet been observed.

The DNS Lambda reads a Cloudflare token from Secrets Manager. The token value belongs there, not in repository files. It reconciles the A record after ECS task changes and on its one-minute schedule. A controlled replacement was previously observed to get a new public IP, update DNS, and return HTTP 200 from the public health endpoint.

## Logs and alerts

The Count container uses the `awslogs` driver. Terraform sets seven-day retention for the app and two Lambda log groups. CloudWatch has ECS CPU/memory and Lambda metrics. The NestJS app currently does not export OpenTelemetry traces or application request metrics.

The two Lambda `Errors` alarms in [the domain Terraform](../terraform/domain.tf) point to the `count-alarms` SNS topic. The email subscription was confirmed, and a direct SNS test message arrived. This proves SNS-to-email delivery; we did not force a Lambda failure or observe an alarm transition to prove the entire alarm path. The alarms cover the DNS and certificate Lambdas, not overall ECS service availability, CPU, memory, or billing.
