output "resumes_table_name" {
  value = aws_dynamodb_table.resumes.name
}

output "transactions_table_name" {
  value = aws_dynamodb_table.transactions.name
}

output "resume_extractions_table_name" {
  value = aws_dynamodb_table.resume_extractions.name
}

output "app_accounts_table_name" {
  value = aws_dynamodb_table.app_accounts.name
}

output "app_auth_challenges_table_name" {
  value = aws_dynamodb_table.app_auth_challenges.name
}

output "app_auth_sessions_table_name" {
  value = aws_dynamodb_table.app_auth_sessions.name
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
