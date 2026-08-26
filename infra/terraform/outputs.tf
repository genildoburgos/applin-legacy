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

output "kits_table_name" {
  value = aws_dynamodb_table.kits.name
}

output "delivery_failures_table_name" {
  value = aws_dynamodb_table.delivery_failures.name
}

output "cv_bucket_stg_name" {
  value = var.enable_stg_bucket ? aws_s3_bucket.cv_bucket_stg[0].id : null
}

output "cv_bucket_stg_arn" {
  value = var.enable_stg_bucket ? aws_s3_bucket.cv_bucket_stg[0].arn : null
}
