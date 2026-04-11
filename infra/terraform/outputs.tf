output "users_table_name" {
  value = aws_dynamodb_table.users.name
}

output "candidate_profiles_table_name" {
  value = aws_dynamodb_table.candidate_profiles.name
}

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