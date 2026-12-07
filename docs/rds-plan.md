# Count: RDS PostgreSQL plan

## Goal

Connect the AWS-hosted Count service to a private RDS for PostgreSQL database, preserving the existing public service until the replacement has been tested. Gene selected RDS for PostgreSQL after comparing it with Aurora.

## Proposed first configuration

- Region: US East (Ohio), where the existing Count service runs.
- One small on-demand `db.t4g.micro` instance, single Availability Zone, and 20 GiB of gp3 storage. This is an inexpensive starting point, not a high-availability setup; confirm class and version availability before deployment.
- PostgreSQL 18 is the current default offered by AWS in Ohio; confirm the exact version and compatibility before provisioning.
- No public database access. Place the database in the existing VPC and allow PostgreSQL traffic from the Count service's security group only. Plan a separate secure operator path for migrations and inspection; don't expose the database to the internet for convenience.
- Use managed secrets, a restricted application database role, and certificate-verified TLS. Do not put credential values in source code, Terraform state, logs or chat.
- Enable automated backups and verify recovery and lifecycle choices before applying. Review the security and cost implications of deletion protection and final snapshots.

## Preliminary cost

AWS Pricing API returned $0.016 per hour for a single-AZ db.t4g.micro PostgreSQL instance in Ohio: $11.68 for 730 hours. The same API returned $0.115 per GiB-month for gp3: 20 GiB is approximately $2.30. A managed master secret is approximately $0.40 per month before API charges, producing a basic $14.38 subtotal. Existing Count charges, any additional runtime/auth secrets, backup overage, networking, taxes and other options are not included. Avoid introducing a NAT gateway without pricing it. No free-tier or credits are assumed.

## Work before deployment

1. Inspect the current HCP Terraform state safely and confirm account, region, subnet availability and service security group. Back up state before any apply, as the existing Terraform README requires.
2. Prepare the database, subnet group, restricted security group and secret references as reviewable Terraform. Obtain a plan and confirm that existing production resources will not be changed unintentionally.
3. Prepare an authenticated operator path for database bootstrap and migrations; define a restricted runtime role. Configure the application and migration tooling to verify the RDS certificate, rather than relying on the local `ssl: false` setting.
4. Prepare and test a new application image, environment settings, Better Auth secret and deployment/rollback procedure. The existing GET route changes state and its security implications need review before exposing the authenticated version.
5. Review the exact changes and complete cost estimate before creating or deploying resources. Apply migrations to the chosen hosted database, deploy, then verify sign-up, sessions, two-user isolation, persistence and health; retain a rollback path.

## Current evidence and limits

On November 30, read-only AWS calls found the Count ECS service active with one running task in Ohio's default VPC. After Gene signed in to HCP Terraform, a reviewed plan created the private, encrypted PostgreSQL 18.3 RDS instance. AWS reported it available with seven-day backups and deletion protection. An initial reserved-name error was resolved by naming the database countdb; the pre-existing ECS service was not changed. A separate migration execution role was created, scoped to the RDS administrator secret. Terraform state was backed up before each apply.

The local app passed authentication, two-user isolation, concurrent increment and restart-persistence checks; temporary local test records were removed. Verified-certificate configuration for remote PostgreSQL is implemented and passes unit, endpoint, lint and build checks. A migration image is being prepared for a one-time private ECS task. Hosted migrations, restricted runtime credentials, app deployment and hosted end-to-end behavior are not yet verified.
