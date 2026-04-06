resource "aws_s3_bucket" "cv_bucket" {
  bucket = var.cv_bucket_name
}

resource "aws_s3_bucket_ownership_controls" "cv_bucket_ownership" {
  bucket = aws_s3_bucket.cv_bucket.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "cv_bucket_public_access" {
  bucket = aws_s3_bucket.cv_bucket.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "cv_bucket_encryption" {
  bucket = aws_s3_bucket.cv_bucket.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "cv_bucket_versioning" {
  bucket = aws_s3_bucket.cv_bucket.id

  versioning_configuration {
    status = var.enable_s3_versioning ? "Enabled" : "Suspended"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "cv_bucket_lifecycle" {
  bucket = aws_s3_bucket.cv_bucket.id

  rule {
    id     = "abort-incomplete-multipart"
    status = "Enabled"

    filter {}

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }

  dynamic "rule" {
    for_each = var.enable_s3_versioning ? [1] : []

    content {
      id     = "expire-noncurrent-versions"
      status = "Enabled"

      noncurrent_version_expiration {
        noncurrent_days = var.s3_noncurrent_version_expiration_days
      }
    }
  }

  depends_on = [aws_s3_bucket_versioning.cv_bucket_versioning]
}