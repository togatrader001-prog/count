# The smoke test can read only the application's own secrets, never the master password.
resource "aws_iam_role" "count_db_smoke_execution" {
  count = var.enable_count_database ? 1 : 0
  name  = "count-db-smoke-execution"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "count_db_smoke_execution" {
  count      = var.enable_count_database ? 1 : 0
  role       = aws_iam_role.count_db_smoke_execution[0].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "count_db_smoke_secrets" {
  count = var.enable_count_database ? 1 : 0
  role  = aws_iam_role.count_db_smoke_execution[0].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "secretsmanager:GetSecretValue"
      Resource = [aws_secretsmanager_secret.count_db_runtime[0].arn, aws_secretsmanager_secret.count_auth[0].arn]
    }]
  })
}
