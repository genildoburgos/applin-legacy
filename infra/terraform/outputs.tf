output "resumes_table_name" {
  value = aws_dynamodb_table.resumes.name
}

output "transactions_table_name" {
  value = aws_dynamodb_table.transactions.name
}

output "cv_bucket_name" {
  value = aws_s3_bucket.cv_bucket.id
}

output "cv_bucket_arn" {
  value = aws_s3_bucket.cv_bucket.arn
}

output "ec2_instance_id" {
  description = "ID da instancia EC2 da API"
  value       = aws_instance.api.id
}

output "ec2_public_ip" {
  description = "IP publico da instancia EC2 (use para SSH e para configurar Cloudflare Tunnel)"
  value       = aws_instance.api.public_ip
}

output "ec2_public_dns" {
  description = "DNS publico da instancia EC2"
  value       = aws_instance.api.public_dns
}

output "iam_role_arn" {
  description = "ARN da IAM Role da instancia (DynamoDB + S3 + SSM)"
  value       = aws_iam_role.api_instance.arn
}

output "ssm_prefix" {
  description = "Prefixo dos parametros SSM — use para preencher os PLACEHOLDERs via CLI"
  value       = "/${var.project_name}/${var.environment}"
}

output "ssh_command" {
  description = "Comando SSH para conectar a instancia (requer chave privada da sua VPS)"
  value       = "ssh -i ~/.ssh/SUA_CHAVE_PRIVADA ec2-user@${aws_instance.api.public_ip}"
}
