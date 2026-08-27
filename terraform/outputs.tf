output "resumes_table_name" {
  value = aws_dynamodb_table.resumes.name
}

output "transactions_table_name" {
  value = aws_dynamodb_table.transactions.name
}

output "billing_webhook_inbox_table_name" {
  value = aws_dynamodb_table.billing_webhook_inbox.name
}

output "resume_extractions_table_name" {
  value = aws_dynamodb_table.resume_extractions.name
}

output "cv_bucket_name" {
  value = aws_s3_bucket.cv_bucket.id
}

output "cv_bucket_arn" {
  value = aws_s3_bucket.cv_bucket.arn
}

output "services_table_name" {
  value = aws_dynamodb_table.services.name
}

output "service_delivery_failures_table_name" {
  value = aws_dynamodb_table.service_delivery_failures.name
}

output "cv_bucket_stg_name" {
  value = var.enable_stg_bucket ? aws_s3_bucket.cv_bucket_stg[0].id : null
}

output "cv_bucket_stg_arn" {
  value = var.enable_stg_bucket ? aws_s3_bucket.cv_bucket_stg[0].arn : null
}

output "evolution_bucket_name" {
  value = var.enable_evolution_bucket ? aws_s3_bucket.evolution_bucket[0].id : null
}

output "evolution_bucket_arn" {
  value = var.enable_evolution_bucket ? aws_s3_bucket.evolution_bucket[0].arn : null
}
