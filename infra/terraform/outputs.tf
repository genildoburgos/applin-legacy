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

# =============================================================================
# ASG Outputs
# =============================================================================

output "asg_name" {
  description = "Nome do Auto Scaling Group — use para monitorar no console AWS"
  value       = aws_autoscaling_group.api.name
}

output "launch_template_id_arm64" {
  description = "ID do Launch Template ARM64 — referência para debugging"
  value       = aws_launch_template.api_arm64.id
}

output "launch_template_id_x86" {
  description = "ID do Launch Template x86 — referência para debugging"
  value       = aws_launch_template.api_x86.id
}

output "iam_role_arn" {
  description = "ARN da IAM Role da instancia (DynamoDB + S3 + SSM)"
  value       = aws_iam_role.api_instance.arn
}

output "ssm_prefix" {
  description = "Prefixo dos parametros SSM — use para preencher os PLACEHOLDERs via CLI"
  value       = "/${var.project_name}/${var.environment}"
}

output "active_instance_ip" {
  description = "Comando AWS CLI para descobrir o IP da instância ativa (muda a cada substituição Spot)"
  value       = "aws ec2 describe-instances --filters \"Name=tag:aws:autoscaling:groupName,Values=${aws_autoscaling_group.api.name}\" \"Name=instance-state-name,Values=running\" --query \"Reservations[0].Instances[0].PublicIpAddress\" --output text --region ${var.aws_region}"
}

output "ssh_command_dynamic" {
  description = "Script para SSH dinâmico — resolve o IP atual automaticamente via AWS CLI"
  value       = "ssh -i ~/.ssh/SUA_CHAVE_PRIVADA ec2-user@$(aws ec2 describe-instances --filters \"Name=tag:aws:autoscaling:groupName,Values=${aws_autoscaling_group.api.name}\" \"Name=instance-state-name,Values=running\" --query \"Reservations[0].Instances[0].PublicIpAddress\" --output text --region ${var.aws_region})"
}
