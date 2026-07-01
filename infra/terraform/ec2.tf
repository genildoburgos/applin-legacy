# =============================================================================
# VPC & Networking
# =============================================================================

resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "${var.project_name}-vpc-${var.environment}"
  }
}

resource "aws_subnet" "public" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "${var.aws_region}a"
  map_public_ip_on_launch = true

  tags = {
    Name = "${var.project_name}-subnet-public-${var.environment}"
  }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name = "${var.project_name}-igw-${var.environment}"
  }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }

  tags = {
    Name = "${var.project_name}-rt-public-${var.environment}"
  }
}

resource "aws_route_table_association" "public" {
  subnet_id      = aws_subnet.public.id
  route_table_id = aws_route_table.public.id
}

# =============================================================================
# Security Group
# Inbound: SSH apenas do CIDR configurado (0.0.0.0/0 temporário; restrinja depois).
# Outbound: tudo liberado (necessário para Cloudflare Tunnel + Docker Hub pulls).
# Portas 80/443 NÃO abertas — tráfego entra exclusivamente via Cloudflare Tunnel.
# =============================================================================

resource "aws_security_group" "api_instance" {
  name        = "${var.project_name}-sg-api-${var.environment}"
  description = "Security group para a instancia da API Applin"
  vpc_id      = aws_vpc.main.id

  ingress {
    description = "SSH - restrinja ao seu IP apos o primeiro acesso"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
  }

  egress {
    description = "Saida total (Cloudflare Tunnel + Docker Hub + AWS APIs)"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-sg-api-${var.environment}"
  }
}

# =============================================================================
# IAM — Least-privilege para DynamoDB + S3
# A instância acessa AWS sem chaves hardcoded (Instance Profile).
# =============================================================================

data "aws_iam_policy_document" "ec2_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "api_instance" {
  name               = "${var.project_name}-role-api-${var.environment}"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume_role.json

  tags = {
    Name = "${var.project_name}-role-api-${var.environment}"
  }
}

data "aws_iam_policy_document" "api_permissions" {
  # DynamoDB — acesso às tabelas do projeto
  statement {
    sid    = "DynamoDBFullAccessApplinTables"
    effect = "Allow"
    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:Query",
      "dynamodb:Scan",
      "dynamodb:BatchGetItem",
      "dynamodb:BatchWriteItem",
      "dynamodb:DescribeTable",
      "dynamodb:TransactWriteItems",
      "dynamodb:TransactGetItems",
    ]
    resources = [
      aws_dynamodb_table.resumes.arn,
      "${aws_dynamodb_table.resumes.arn}/index/*",
      aws_dynamodb_table.resume_analyses.arn,
      "${aws_dynamodb_table.resume_analyses.arn}/index/*",
      aws_dynamodb_table.transactions.arn,
      "${aws_dynamodb_table.transactions.arn}/index/*",
      aws_dynamodb_table.candidate_profiles.arn,
      "${aws_dynamodb_table.candidate_profiles.arn}/index/*",
      aws_dynamodb_table.global_metrics.arn,
      "${aws_dynamodb_table.global_metrics.arn}/index/*",
      aws_dynamodb_table.email_campaigns.arn,
      "${aws_dynamodb_table.email_campaigns.arn}/index/*",
      aws_dynamodb_table.leads.arn,
      "${aws_dynamodb_table.leads.arn}/index/*",
    ]
  }

  # S3 — bucket de CVs (objetos + presigned URLs)
  statement {
    sid    = "S3CVBucketAccess"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:HeadObject",
      "s3:ListBucket",
    ]
    resources = [
      aws_s3_bucket.cv_bucket.arn,
      "${aws_s3_bucket.cv_bucket.arn}/*",
    ]
  }

  # SSM Parameter Store — pull de secrets no bootstrap e runtime
  statement {
    sid    = "SSMParameterStoreReadApplin"
    effect = "Allow"
    actions = [
      "ssm:GetParameter",
      "ssm:GetParameters",
      "ssm:GetParametersByPath",
    ]
    resources = [
      "arn:aws:ssm:${var.aws_region}:*:parameter/${var.project_name}/${var.environment}/*",
    ]
  }
}

resource "aws_iam_policy" "api_permissions" {
  name        = "${var.project_name}-policy-api-${var.environment}"
  description = "Permissoes minimas da API Applin: DynamoDB, S3, SSM"
  policy      = data.aws_iam_policy_document.api_permissions.json
}

resource "aws_iam_role_policy_attachment" "api_permissions" {
  role       = aws_iam_role.api_instance.name
  policy_arn = aws_iam_policy.api_permissions.arn
}

resource "aws_iam_instance_profile" "api_instance" {
  name = "${var.project_name}-profile-api-${var.environment}"
  role = aws_iam_role.api_instance.name
}

# =============================================================================
# Key Pair — usa a chave pública da sua VPS atual
# =============================================================================

resource "aws_key_pair" "api" {
  key_name   = "${var.project_name}-key-${var.environment}"
  public_key = var.ec2_ssh_public_key

  tags = {
    Name = "${var.project_name}-key-${var.environment}"
  }
}

# =============================================================================
# EC2 — t4g.small (Graviton2 ARM64) ou t3a.small (x86), conforme var
# Amazon Linux 2023 com bootstrap automático via user_data
# =============================================================================

# Busca a AMI mais recente do Amazon Linux 2023 para ARM64
data "aws_ami" "amazon_linux_2023_arm64" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*-kernel-*-arm64"]
  }

  filter {
    name   = "architecture"
    values = ["arm64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# Busca a AMI mais recente do Amazon Linux 2023 para x86_64 (fallback)
data "aws_ami" "amazon_linux_2023_x86" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*-kernel-*-x86_64"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

locals {
  # Seleciona AMI e tipo baseado na variável
  is_arm        = startswith(var.ec2_instance_type, "t4g") || startswith(var.ec2_instance_type, "m7g") || startswith(var.ec2_instance_type, "c7g")
  selected_ami  = local.is_arm ? data.aws_ami.amazon_linux_2023_arm64.id : data.aws_ami.amazon_linux_2023_x86.id
}

resource "aws_instance" "api" {
  ami                    = local.selected_ami
  instance_type          = var.ec2_instance_type
  subnet_id              = aws_subnet.public.id
  vpc_security_group_ids = [aws_security_group.api_instance.id]
  iam_instance_profile   = aws_iam_instance_profile.api_instance.name
  key_name               = aws_key_pair.api.key_name

  root_block_device {
    volume_type           = "gp3"
    volume_size           = 30
    delete_on_termination = true
    encrypted             = true

    tags = {
      Name = "${var.project_name}-ebs-root-${var.environment}"
    }
  }

  user_data = templatefile("${path.module}/bootstrap.sh.tpl", {
    project_name = var.project_name
    environment  = var.environment
    aws_region   = var.aws_region
  })

  user_data_replace_on_change = false

  tags = {
    Name = "${var.project_name}-api-${var.environment}"
    Role = "api"
  }

  lifecycle {
    ignore_changes = [
      # Evita recriação da instância ao trocar apenas a AMI (updates via SSM/patching)
      ami,
      user_data,
    ]
  }
}
