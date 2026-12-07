# Values are provisioned separately and never stored in Terraform state.
resource "aws_secretsmanager_secret" "count_db_runtime" {
  count                   = var.enable_count_database ? 1 : 0
  name                    = "count/postgres-runtime"
  recovery_window_in_days = 7
}

resource "aws_secretsmanager_secret" "count_auth" {
  count                   = var.enable_count_database ? 1 : 0
  name                    = "count/better-auth"
  recovery_window_in_days = 7
}

resource "aws_iam_role_policy" "count_execution_runtime_secrets" {
  count = var.enable_count_rds_deployment ? 1 : 0
  name  = "count-read-runtime-secrets"
  role  = aws_iam_role.execution.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "secretsmanager:GetSecretValue"
      Resource = [aws_secretsmanager_secret.count_db_runtime[0].arn, aws_secretsmanager_secret.count_auth[0].arn]
    }]
  })
}
