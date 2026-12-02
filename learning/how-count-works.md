# How Count works

## A request and the counter

`GET https://count.trendpointlabs.com/count` goes to the Cloudflare proxy, then by HTTPS to the Count task's public address. The AWS security group permits origin HTTPS from the configured Cloudflare IPv4 ranges. There is no load balancer or CloudFront distribution in this route.

In [the controller](../src/app.controller.ts), `@Controller('count')` and `@Get()` select `GET /count`; the method calls `this.appService.increment()`. `Cache-Control: no-store` tells clients and intermediaries not to cache that changing response. In [the service](../src/app.service.ts), `private count = 0` belongs to the service instance and `this.count += 1` advances it for each request. [The health controller](../src/health.controller.ts) returns `{ status: 'ok' }` at `/health` without incrementing. [The bootstrap code](../src/main.ts) starts the NestJS server and requires a TLS bundle when `PORT=443`.

The count lives in one running process. A replacement task starts a fresh process and count. An earlier live check saw roughly 12 then 13 after a refresh; that confirms an increment happened, but it does not establish the value before the first page load. This was a site observation matched to code, not a captured runtime trace.

## Where the ECS task is specified

In [Terraform's `main.tf`](../terraform/main.tf):

| Terraform block | What it means |
| --- | --- |
| `aws_ecs_cluster.count` | The ECS cluster named `count`, which groups the service and tasks. |
| `aws_ecs_task_definition.count` | The task blueprint: Fargate compatibility, 0.25 vCPU (`cpu = "256"`), 512 MiB memory, one `count` container, image URI, port, logs, secret, and health check. |
| `aws_ecs_service.count` | The long-running service in that cluster. It references the task definition, uses Fargate, and sets `desired_count = 1`. |

`desired_count = 1` is the scheduler's target, not a hard minimum guaranteeing one task at every instant. A deployment can briefly have an old and new task at once; a failure or replacement can briefly leave no healthy task. A task definition is a blueprint, and a running task is an instance launched from that blueprint. The one container is inside the task; the service is inside the cluster. Fargate supplies compute for the task; it is not a second cluster.

The task's container image comes from `image = var.image_uri`. [The Dockerfile](../Dockerfile) describes how to build that image with Node, dependencies, compiled app, and the `start:prod` command. ECR stores the built image; it does not run it.

## Why the public hostname stays usable

A replacement Fargate task may receive a new public IPv4 address. [The DNS reconciler](../terraform/functions/dns_reconcile/handler.py) looks for a healthy Count task and updates Cloudflare's proxied A record. An ECS task-state event invokes it, and a one-minute schedule provides a second opportunity. Until the new task is healthy and DNS updates, a single-task deployment can have a short gap. The configured security group still gates the origin connection; the public task address is not intended as a direct visitor route.
