resource "aws_s3_bucket" "cv_bucket" {
  bucket = var.cv_bucket_name
}

# ---------------------------------------------------------------------------
# Bucket de Homologação (stg)
# ---------------------------------------------------------------------------

resource "aws_s3_bucket" "cv_bucket_stg" {
  count  = var.enable_stg_bucket ? 1 : 0
  bucket = var.cv_bucket_stg_name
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
  block_public_policy     = !var.enable_public_s3_delivery
  ignore_public_acls      = true
  restrict_public_buckets = !var.enable_public_s3_delivery
}

resource "aws_s3_bucket_policy" "cv_bucket_delivery_policy" {
  count  = var.enable_public_s3_delivery ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "PublicReadPurchasedKitsOnly"
      Effect    = "Allow"
      Principal = "*"
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.cv_bucket.arn}/services/*"
    }]
  })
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

  rule {
    id     = "expire-kit-artifacts"
    status = "Enabled"

    filter {
      prefix = "services/"
    }

    expiration {
      days = var.s3_kit_retention_days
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

# ---------------------------------------------------------------------------
# Recursos do bucket de Homologação (stg) — espelho exato do prod
# ---------------------------------------------------------------------------

resource "aws_s3_bucket_ownership_controls" "cv_bucket_stg_ownership" {
  count  = var.enable_stg_bucket ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket_stg[0].id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "cv_bucket_stg_public_access" {
  count  = var.enable_stg_bucket ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket_stg[0].id

  block_public_acls       = true
  block_public_policy     = !var.enable_public_s3_delivery
  ignore_public_acls      = true
  restrict_public_buckets = !var.enable_public_s3_delivery
}

resource "aws_s3_bucket_policy" "cv_bucket_stg_delivery_policy" {
  count  = var.enable_stg_bucket && var.enable_public_s3_delivery ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket_stg[0].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "PublicReadPurchasedKitsOnly"
      Effect    = "Allow"
      Principal = "*"
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.cv_bucket_stg[0].arn}/services/*"
    }]
  })
}

resource "aws_s3_bucket_server_side_encryption_configuration" "cv_bucket_stg_encryption" {
  count  = var.enable_stg_bucket ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket_stg[0].id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "cv_bucket_stg_versioning" {
  count  = var.enable_stg_bucket ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket_stg[0].id

  versioning_configuration {
    status = var.enable_s3_versioning ? "Enabled" : "Suspended"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "cv_bucket_stg_lifecycle" {
  count  = var.enable_stg_bucket ? 1 : 0
  bucket = aws_s3_bucket.cv_bucket_stg[0].id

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

  depends_on = [aws_s3_bucket_versioning.cv_bucket_stg_versioning]
}

# ---------------------------------------------------------------------------
# Bucket privado de mídia da Evolution API
# Uso exclusivo da Evolution API (S3_ENABLED). Armazena a mídia de mensagens
# do WhatsApp. Sempre privado: o acesso é feito pela própria Evolution via
# credenciais/URLs presigned, nunca por leitura pública.
# ---------------------------------------------------------------------------

resource "aws_s3_bucket" "evolution_bucket" {
  count  = var.enable_evolution_bucket ? 1 : 0
  bucket = var.evolution_bucket_name
}

resource "aws_s3_bucket_ownership_controls" "evolution_bucket_ownership" {
  count  = var.enable_evolution_bucket ? 1 : 0
  bucket = aws_s3_bucket.evolution_bucket[0].id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "evolution_bucket_public_access" {
  count  = var.enable_evolution_bucket ? 1 : 0
  bucket = aws_s3_bucket.evolution_bucket[0].id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "evolution_bucket_encryption" {
  count  = var.enable_evolution_bucket ? 1 : 0
  bucket = aws_s3_bucket.evolution_bucket[0].id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "evolution_bucket_versioning" {
  count  = var.enable_evolution_bucket ? 1 : 0
  bucket = aws_s3_bucket.evolution_bucket[0].id

  versioning_configuration {
    status = var.enable_s3_versioning ? "Enabled" : "Suspended"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "evolution_bucket_lifecycle" {
  count  = var.enable_evolution_bucket ? 1 : 0
  bucket = aws_s3_bucket.evolution_bucket[0].id

  rule {
    id     = "abort-incomplete-multipart"
    status = "Enabled"

    filter {}

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }

  dynamic "rule" {
    for_each = var.evolution_media_retention_days > 0 ? [1] : []

    content {
      id     = "expire-evolution-media"
      status = "Enabled"

      filter {}

      expiration {
        days = var.evolution_media_retention_days
      }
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

  depends_on = [aws_s3_bucket_versioning.evolution_bucket_versioning]
}
