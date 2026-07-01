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

# =============================================================================
# Launch Template — ARM64 (t4g.medium / t4g.small — Graviton, custo mínimo)
# =============================================================================

resource "aws_launch_template" "api_arm64" {
  name_prefix   = "${var.project_name}-lt-arm64-${var.environment}-"
  description   = "Applin API - ARM64 Graviton (Spot primário)"
  image_id      = data.aws_ami.amazon_linux_2023_arm64.id
  instance_type = var.asg_spot_instance_types[0] # t4g.medium como default

  iam_instance_profile {
    name = aws_iam_instance_profile.api_instance.name
  }

  vpc_security_group_ids = [aws_security_group.api_instance.id]
  key_name               = aws_key_pair.api.key_name

  block_device_mappings {
    device_name = "/dev/xvda"

    ebs {
      volume_type           = "gp3"
      volume_size           = var.ebs_volume_size
      delete_on_termination = true
      encrypted             = true
    }
  }

  user_data = base64encode(templatefile("${path.module}/bootstrap.sh.tpl", {
    project_name = var.project_name
    environment  = var.environment
    aws_region   = var.aws_region
  }))

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required" # IMDSv2 obrigatório (segurança)
    http_put_response_hop_limit = 2
  }

  monitoring {
    enabled = false # Sem detailed monitoring (reduz custo)
  }

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name = "${var.project_name}-api-${var.environment}"
      Role = "api"
      Arch = "arm64"
    }
  }

  tag_specifications {
    resource_type = "volume"
    tags = {
      Name = "${var.project_name}-ebs-root-${var.environment}"
    }
  }

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-lt-arm64-${var.environment}"
  }
}

# =============================================================================
# Launch Template — x86_64 (t3a.small / t3a.medium — fallback cross-arch)
# Necessário porque ARM e x86 têm AMIs diferentes.
# O Docker Hub já tem imagem multi-arch, então a API roda igualmente em ambas.
# =============================================================================

resource "aws_launch_template" "api_x86" {
  name_prefix   = "${var.project_name}-lt-x86-${var.environment}-"
  description   = "Applin API - x86_64 (Spot fallback quando ARM indisponível)"
  image_id      = data.aws_ami.amazon_linux_2023_x86.id
  instance_type = var.asg_spot_x86_fallback_types[0] # t3a.small como default

  iam_instance_profile {
    name = aws_iam_instance_profile.api_instance.name
  }

  vpc_security_group_ids = [aws_security_group.api_instance.id]
  key_name               = aws_key_pair.api.key_name

  block_device_mappings {
    device_name = "/dev/xvda"

    ebs {
      volume_type           = "gp3"
      volume_size           = var.ebs_volume_size
      delete_on_termination = true
      encrypted             = true
    }
  }

  user_data = base64encode(templatefile("${path.module}/bootstrap.sh.tpl", {
    project_name = var.project_name
    environment  = var.environment
    aws_region   = var.aws_region
  }))

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 2
  }

  monitoring {
    enabled = false
  }

  tag_specifications {
    resource_type = "instance"
    tags = {
      Name = "${var.project_name}-api-${var.environment}"
      Role = "api"
      Arch = "x86_64"
    }
  }

  tag_specifications {
    resource_type = "volume"
    tags = {
      Name = "${var.project_name}-ebs-root-${var.environment}"
    }
  }

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-lt-x86-${var.environment}"
  }
}

# =============================================================================
# Auto Scaling Group — Mixed Instances Policy (Spot + On-Demand fallback)
#
# Estratégia:
# 1. Tenta Spot ARM64 (t4g.medium → t4g.small) — custo mínimo ~R$52/mês
# 2. Se ARM esgotado, tenta Spot x86 (t3a.small → t3a.medium)
# 3. Se NENHUM Spot disponível, sobe On-Demand t4g.small (~R$71/mês)
#
# Tamanho fixo: min=1, max=1, desired=1 (single instance, sem scale-out)
# =============================================================================

resource "aws_autoscaling_group" "api" {
  name                = "${var.project_name}-asg-api-${var.environment}"
  desired_capacity    = 1
  min_size            = 1
  max_size            = 1
  vpc_zone_identifier = [aws_subnet.public.id]

  health_check_type         = "EC2"
  health_check_grace_period = 420 # 7 min — tempo do bootstrap completo

  # Permite substituição 100% (single instance: precisa derrubar para subir nova)
  instance_refresh {
    strategy = "Rolling"
    preferences {
      min_healthy_percentage = 0
    }
  }

  # Rebalanceamento automático: se Spot está prestes a ser retomada,
  # o ASG inicia proativamente outra instância antes de perder a atual.
  capacity_rebalance = true

  termination_policies = ["OldestInstance"]

  mixed_instances_policy {
    instances_distribution {
      # 0% On-Demand base = tenta SEMPRE Spot primeiro
      on_demand_base_capacity                  = 0
      on_demand_percentage_above_base_capacity = 0
      spot_allocation_strategy                 = "price-capacity-optimized"

      # Se nenhum Spot disponível, o ASG sobe On-Demand automaticamente
      # (comportamento nativo quando todos os Spot pools estão esgotados)
    }

    launch_template {
      launch_template_specification {
        launch_template_id = aws_launch_template.api_arm64.id
        version            = "$Latest"
      }

      # Override 1: t4g.medium Spot ARM64 (primário — 4 GB RAM para Gotenberg)
      override {
        instance_type = var.asg_spot_instance_types[0]
        launch_template_specification {
          launch_template_id = aws_launch_template.api_arm64.id
          version            = "$Latest"
        }
      }

      # Override 2: t4g.small Spot ARM64 (fallback ARM menor — 2 GB)
      override {
        instance_type = var.asg_spot_instance_types[1]
        launch_template_specification {
          launch_template_id = aws_launch_template.api_arm64.id
          version            = "$Latest"
        }
      }

      # Override 3: t3a.small Spot x86 (fallback cross-arch)
      override {
        instance_type = var.asg_spot_x86_fallback_types[0]
        launch_template_specification {
          launch_template_id = aws_launch_template.api_x86.id
          version            = "$Latest"
        }
      }

      # Override 4: t3a.medium Spot x86 (fallback x86 com mais RAM)
      override {
        instance_type = var.asg_spot_x86_fallback_types[1]
        launch_template_specification {
          launch_template_id = aws_launch_template.api_x86.id
          version            = "$Latest"
        }
      }
    }
  }

  tag {
    key                 = "Name"
    value               = "${var.project_name}-api-${var.environment}"
    propagate_at_launch = true
  }

  tag {
    key                 = "Environment"
    value               = var.environment
    propagate_at_launch = true
  }

  tag {
    key                 = "ManagedBy"
    value               = "terraform"
    propagate_at_launch = true
  }

  lifecycle {
    create_before_destroy = true
  }
}
