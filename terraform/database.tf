# Review the Terraform plan before creating or modifying this database.
variable "enable_count_database" {
  description = "Enable the private Count PostgreSQL database after reviewing the plan and cost."
  type        = bool
  default     = true
}

resource "aws_db_subnet_group" "count" {
  count      = var.enable_count_database ? 1 : 0
  name       = "count-postgres"
  subnet_ids = data.aws_subnets.default.ids
}

resource "aws_security_group" "count_database" {
  count       = var.enable_count_database ? 1 : 0
  name        = "count-postgres"
  description = "PostgreSQL access from the Count ECS service only"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description     = "PostgreSQL from Count ECS"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.count.id]
  }
}

resource "aws_db_instance" "count" {
  count                       = var.enable_count_database ? 1 : 0
  identifier                  = "count-postgres"
  engine                      = "postgres"
  engine_version              = "18.3"
  instance_class              = "db.t4g.micro"
  allocated_storage           = 20
  storage_type                = "gp3"
  storage_encrypted           = true
  db_name                     = "countdb"
  username                    = "countadmin"
  manage_master_user_password = true
  db_subnet_group_name        = aws_db_subnet_group.count[0].name
  vpc_security_group_ids      = [aws_security_group.count_database[0].id]
  publicly_accessible         = false
  multi_az                    = false
  backup_retention_period     = 7
  auto_minor_version_upgrade  = true
  deletion_protection         = true
  skip_final_snapshot         = false
  final_snapshot_identifier   = "count-postgres-final"
}
