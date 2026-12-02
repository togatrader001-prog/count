# What we verified and what comes next

## Observations through November 2, 2026

| Action | Observed result |
| --- | --- |
| Moved Terraform state from local storage to HCP Terraform | The workspace showed 34 state entries (32 managed resources and 2 data sources); the post-migration plan reported no changes to AWS. |
| Pushed HCP workspace configuration (`fcaec96`) | GitHub Actions CI completed successfully and published an image to ECR. It did not deploy ECS. |
| Added SNS notification wiring for both Lambda error alarms (`c945c10`) | AWS showed the topic, restricted policy, confirmed email subscription, and both alarm actions pointing to the topic. |
| Sent a direct SNS test | The message arrived in the subscribed inbox. An actual CloudWatch alarm transition was not triggered. |
| Ran a final Terraform plan after the notification apply | Terraform reported no changes. |
| Pushed the alarm commit | Its GitHub Actions run also completed successfully and published an image; it did not deploy ECS. |
| Refreshed the live `/count` page | The displayed number rose roughly from 12 to 13. Reading the controller and service explains that behavior. |

The leaked screenshot token was subsequently revoked in HCP by Gene, and the CLI credential file used for later work was removed locally. No token or notification address was committed. Those are historical actions, not a claim about current credentials.

## Limits and next step

One desired task and an in-memory counter keep this project small and explainable, but task replacement resets the number and can briefly interrupt service. There is no database yet, no automatic image deployment from CI, and no observed natural ACM renewal. A direct SNS message proves delivery only; service failure coverage is still a separate decision.

The next learning deliverable is to explain one Count request and one image deployment in your own words using [the diagram](count-architecture.html) and the exact files linked in this folder. Then choose a specific question that needs a new signal before adding OpenTelemetry. Persistent data, higher availability, and additional alerts can be evaluated against actual requirements rather than assumed now.
