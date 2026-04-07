output "users_table_name" {
  value = aws_dynamodb_table.users.name
}

output "candidate_profiles_table_name" {
  value = aws_dynamodb_table.candidate_profiles.name
}

output "resumes_table_name" {
  value = aws_dynamodb_table.resumes.name
}

output "workflow_executions_table_name" {
  value = aws_dynamodb_table.workflow_executions.name
}

output "cv_bucket_name" {
  value = aws_s3_bucket.cv_bucket.id
}

output "cv_bucket_arn" {
  value = aws_s3_bucket.cv_bucket.arn
}

output "workflow_execution_ttl_days" {
  value = var.workflow_execution_ttl_days
}

output "n8n_workflow_extract_url" {
  value = var.n8n_workflow_extract_url
}

output "n8n_workflow_optimize_url" {
  value = var.n8n_workflow_optimize_url
}

output "n8n_workflow_generate_pdf_url" {
  value = var.n8n_workflow_generate_pdf_url
}