# A separate execution role keeps the RDS master secret out of the web service.
resource "aws_iam_role" "count_db_migration_execution" {
  count = var.enable_count_database ? 1 : 0
  name  = "count-db-migration-execution"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Principal = { Service = "ecs-tasks.amazonaws.com" }, Action = "sts:AssumeRole" }]
  })
}

resource "aws_iam_role_policy_attachment" "count_db_migration_execution" {
  count      = var.enable_count_database ? 1 : 0
  role       = aws_iam_role.count_db_migration_execution[0].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "count_db_migration_secret" {
  count = var.enable_count_database ? 1 : 0
  name  = "count-db-migration-read-master-secret"
  role  = aws_iam_role.count_db_migration_execution[0].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = ["secretsmanager:GetSecretValue"]
      Resource = [
        aws_db_instance.count[0].master_user_secret[0].secret_arn,
        aws_secretsmanager_secret.count_db_runtime[0].arn,
      ]
    }]
  })
}
