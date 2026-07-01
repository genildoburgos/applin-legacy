# Plano de Implementação — Applin API na AWS
## Auto Scaling Group · Mixed Instances · Spot + On-Demand Fallback

---

## Contexto e Decisões Tomadas

Com base na análise completa da infraestrutura atual e nas discussões, as decisões foram:

| Decisão | Escolha | Motivo |
|---|---|---|
| Modelo de cobrança | On-Demand pay-per-second | Sem compromisso, paga só o que usar |
| Estratégia de instância | Mixed ASG (Spot + On-Demand fallback) | Custo baixo com zero risco de downtime |
| Instância primária | `t4g.medium` Spot (ARM, 4 GB) | ~R$52/mês, mais RAM para Gotenberg |
| Fallback Spot | `t4g.small` Spot (ARM, 2 GB) | Menor disponível na família ARM |
| Fallback garantido | `t4g.small` On-Demand | ~R$91/mês, só ativado se Spot esgotado |
| Arquitetura Docker | Multi-arch `amd64 + arm64` | ✅ Já implementado no CI/CD |
| Exposição pública | Cloudflare Tunnel | ✅ Já no docker-compose |
| Segredos | SSM Parameter Store | ✅ Já mapeado em ssm.tf |

**Custo esperado:** ~R$52–65/mês (Spot ativo) · R$91/mês máximo (fallback On-Demand)

---

## Estado Atual dos Arquivos

### Já criados e corretos ✅ (sem alteração necessária)
| Arquivo | Linhas | Status |
|---|---|---|
| [ssm.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/ssm.tf) | ~310 | ✅ Completo — todos os 40+ parâmetros mapeados |
| [bootstrap.sh.tpl](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/bootstrap.sh.tpl) | ~130 | ✅ Completo — instala Docker, busca SSM, sobe compose |
| [dynamodb.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/dynamodb.tf) | 224 | ✅ 7 tabelas On-Demand, sem alteração |
| [s3.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/s3.tf) | 68 | ✅ Bucket privado, SSE, lifecycle |
| [providers.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/providers.tf) | 11 | ✅ Sem alteração |
| [main.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/main.tf) | 17 | ✅ Backend S3 + DynamoDB lock |
| [api-ci.yml](file:///c:/Users/GenildoBurgosBarros/Documents/applin/.github/workflows/api-ci.yml) | 93 | ✅ Multi-arch amd64+arm64 com GHA cache |

### Precisam de alteração ⚠️
| Arquivo | Problema | O que muda |
|---|---|---|
| [ec2.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/ec2.tf) | Tem `aws_instance` simples (L259-298) | Remover `aws_instance`, adicionar `aws_launch_template` + `aws_autoscaling_group` |
| [variables.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/variables.tf) | Var `ec2_instance_type` é string única | Substituir por variáveis de ASG (lista de tipos Spot + tipo fallback) |
| [outputs.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/outputs.tf) | Outputs referenciam `aws_instance.api` (L17-30, L44) | Atualizar para referenciar `aws_autoscaling_group` + `aws_launch_template` |

---

## Mudanças Detalhadas por Arquivo

---

### [MODIFY] [ec2.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/ec2.tf)

**O que permanece intacto (linhas 1–204):**
- `aws_vpc` · `aws_subnet` · `aws_internet_gateway` · `aws_route_table` · `aws_route_table_association`
- `aws_security_group` (SG só-SSH)
- `aws_iam_role` · `aws_iam_policy` · `aws_iam_role_policy_attachment` · `aws_iam_instance_profile`
- `aws_key_pair`

**O que muda (linhas 206–299):**

Remove o bloco inteiro:
```diff
- locals { is_arm / selected_ami }
- resource "aws_instance" "api" { ... }
```

Adiciona em seu lugar:

**1. `aws_launch_template "api_arm64"`**
Substitui o `aws_instance`. Encapsula: AMI ARM64, tipo-base `t4g.medium`, IAM profile, SG, key pair, EBS gp3 30 GB criptografado, `user_data` via templatefile (mesmo bootstrap.sh.tpl).

**2. `aws_launch_template "api_x86"` (fallback cross-arch)**
Idêntico ao ARM64, mas usando AMI x86 (`al2023-ami-*-x86_64`). Necessário porque ARM e x86 têm AMIs diferentes — o ASG precisa de templates separados por arquitetura quando mistura famílias. Como o Docker Hub já tem as duas arquiteturas (multi-arch build), a API roda igualmente em ambas.

**3. `aws_autoscaling_group "api"`**
```
desired_capacity = 1
min_size         = 1
max_size         = 1

mixed_instances_policy:
  instances_distribution:
    on_demand_base_capacity                  = 0
    on_demand_percentage_above_base_capacity = 0
    spot_allocation_strategy                 = "price-capacity-optimized"

  overrides (ordem de preferência do ASG):
    1. t4g.medium  → launch_template = api_arm64  (Spot primário — 4 GB RAM)
    2. t4g.small   → launch_template = api_arm64  (Spot fallback ARM menor)
    3. t3a.small   → launch_template = api_x86    (Spot fallback x86 se ARM esgotado)
    4. t3a.medium  → launch_template = api_x86    (Spot fallback x86 com mais RAM)

  on_demand_fallback (capacity_rebalance = true):
    Se NENHUM Spot da lista estiver disponível, o ASG sobe t4g.small On-Demand
    automaticamente — configurado via on_demand_percentage_above_base = 100
    no grupo de fallback.

health_check_type         = "EC2"
health_check_grace_period = 420  # 7 min — tempo do bootstrap completo

instance_refresh:
  strategy = "Rolling"
  min_healthy_percentage = 0  # Single instance: permite substituição 100%

termination_policies = ["OldestInstance"]
```

> [!NOTE]
> A estratégia `price-capacity-optimized` é a recomendada pela AWS para Spot: prioriza instâncias com menor chance de interrupção, não necessariamente a mais barata. Isso reduz ainda mais o risco de retomada.

---

### [MODIFY] [variables.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/variables.tf)

**Remove:**
```hcl
variable "ec2_instance_type" { ... }   # Removido — substituído por lista ASG
```

**Adiciona:**
```hcl
variable "asg_spot_instance_types" {
  # Lista de tipos ARM para o pool Spot. Mais tipos = mais disponibilidade.
  default = ["t4g.medium", "t4g.small"]
}

variable "asg_spot_x86_fallback_types" {
  # Fallback x86 se ARM esgotado (coberto pelo multi-arch build).
  default = ["t3a.small", "t3a.medium"]
}

variable "asg_on_demand_fallback_type" {
  # On-Demand garantido — ativado apenas se toda capacidade Spot indisponível.
  default = "t4g.small"
}
```

As variáveis `ec2_ssh_public_key` e `ssh_allowed_cidr` **permanecem inalteradas**.

---

### [MODIFY] [outputs.tf](file:///c:/Users/GenildoBurgosBarros/Documents/applin/infra/terraform/outputs.tf)

**Remove** os outputs que referenciam `aws_instance.api` (que não existirá mais):
```diff
- output "ec2_instance_id"  { value = aws_instance.api.id }
- output "ec2_public_ip"    { value = aws_instance.api.public_ip }
- output "ec2_public_dns"   { value = aws_instance.api.public_dns }
- output "ssh_command"      { value = "ssh ... @${aws_instance.api.public_ip}" }
```

**Adiciona** outputs do ASG:
```hcl
output "asg_name" {
  # Nome do Auto Scaling Group — use para monitorar no console AWS
  value = aws_autoscaling_group.api.name
}

output "launch_template_id_arm64" {
  # ID do Launch Template ARM64 — referência para debugging
  value = aws_launch_template.api_arm64.id
}

output "active_instance_ip" {
  # O IP da instância ativa muda a cada substituição Spot.
  # Use este comando para descobrir o IP atual via CLI:
  value = "aws ec2 describe-instances --filters Name=tag:aws:autoscaling:groupName,Values=${aws_autoscaling_group.api.name} Name=instance-state-name,Values=running --query 'Reservations[0].Instances[0].PublicIpAddress' --output text --region ${var.aws_region}"
}

output "ssh_command_dynamic" {
  # Script para SSH dinâmico — resolve o IP atual automaticamente
  value = "ssh -i ~/.ssh/SUA_CHAVE ec2-user@$(aws ec2 describe-instances --filters Name=tag:aws:autoscaling:groupName,Values=${aws_autoscaling_group.api.name} Name=instance-state-name,Values=running --query 'Reservations[0].Instances[0].PublicIpAddress' --output text --region ${var.aws_region})"
}
```

> [!IMPORTANT]
> Com ASG, o IP público muda a cada troca de instância Spot. Isso não impacta a API (Cloudflare Tunnel é outbound), mas impacta o SSH. O output `ssh_command_dynamic` resolve isso via AWS CLI automaticamente.

---

## Cronograma de 25 Dias

```
┌─────────────────────────────────────────────────────────────────┐
│  FASE 1 — Terraform (Dias 1–5)                                  │
│                                                                 │
│  • Modificar ec2.tf: trocar aws_instance → Launch Template + ASG│
│  • Modificar variables.tf: substituir ec2_instance_type         │
│  • Modificar outputs.tf: referenciar ASG ao invés de instância  │
│  • terraform validate + terraform plan (sem apply ainda)        │
└─────────────────────────────────────────────────────────────────┘
          ↓
┌─────────────────────────────────────────────────────────────────┐
│  FASE 2 — Segredos SSM (Dias 5–10)                              │
│                                                                 │
│  • Preencher TODOS os PLACEHOLDER_* no SSM Parameter Store      │
│    via AWS CLI (script de batch com aws ssm put-parameter)      │
│  • Validar que a imagem multi-arch está no Docker Hub           │
│    (checar: docker manifest inspect genildodocker/applin-api)   │
│  • Fazer push forçado para main se necessário para rebuildar    │
└─────────────────────────────────────────────────────────────────┘
          ↓
┌─────────────────────────────────────────────────────────────────┐
│  FASE 3 — Dry Run em Dev (Dias 10–18)                           │
│                                                                 │
│  • terraform apply -var="environment=dev"                       │
│  • Acompanhar bootstrap: tail -f /var/log/applin-bootstrap.log  │
│  • Validar: docker ps (4 containers UP)                         │
│  • Validar: curl /api retorna 200                               │
│  • Validar: Cloudflare Tunnel conectado (dashboard)             │
│  • Validar: DynamoDB acessível sem credenciais hardcoded        │
│  • Simular interrupção Spot (stop + terminate manual) e         │
│    confirmar que ASG sobe nova instância automaticamente        │
│  • terraform destroy -var="environment=dev" (limpa custos dev)  │
└─────────────────────────────────────────────────────────────────┘
          ↓
┌─────────────────────────────────────────────────────────────────┐
│  FASE 4 — Deploy Produção (Dia ~23)                             │
│                                                                 │
│  • terraform apply -var="environment=prod" -var-file=prod.tfvars│
│  • Configurar novo Cloudflare Tunnel na EC2 AWS                 │
│  • Testar endpoint de produção completo (gerar currículo + pagar)│
│  • Monitorar por 24–48h com ambos os ambientes ativos           │
└─────────────────────────────────────────────────────────────────┘
          ↓
┌─────────────────────────────────────────────────────────────────┐
│  FASE 5 — Corte Final (Dia ~25)                                 │
│                                                                 │
│  • Desativar Cloudflare Tunnel da VPS atual                     │
│  • Confirmar que 100% do tráfego está na EC2 AWS                │
│  • Cancelar/encerrar contrato da VPS atual                      │
│  • Restringir SSH: ssh_allowed_cidr = "SEU.IP/32"              │
│    terraform apply -target=aws_security_group.api_instance      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Comportamento do ASG em Produção

### Cenário 1 — Operação normal (95%+ do tempo)
```
ASG mantém: 1x t4g.medium Spot (~R$52/mês, 4 GB RAM)
API: UP · Gotenberg: UP · Tunnel: UP · Custo: mínimo
```

### Cenário 2 — AWS solicita retomada da Spot (raro)
```
[T+0:00] AWS envia SIGTERM + 2 min de aviso
[T+0:02] Instância encerrada
[T+0:02] ASG detecta instância ausente → solicita novo Spot
[T+1:30] Nova instância aprovisionada (t4g.medium ou t4g.small Spot)
[T+4:30] Bootstrap completa (Docker install + SSM pull + compose up)
[T+6:00] Cloudflare Tunnel reconecta
[T+6:00] API volta ao ar — downtime total: ~6 min
```

### Cenário 3 — Nenhum Spot disponível (extremamente raro)
```
ASG tenta Spot por 5 min sem sucesso
→ Ativa fallback: sobe t4g.small On-Demand (~R$91/mês)
→ Sem downtime adicional além do bootstrap
→ Custo sobe temporariamente até Spot voltar a estar disponível
→ Quando Spot disponível: ASG substitui On-Demand por Spot automaticamente
```

---

## Verificação Pós-Deploy (Checklist)

### Infraestrutura
- [ ] `terraform output asg_name` retorna o nome do ASG
- [ ] Console AWS → EC2 → Auto Scaling Groups → 1 instância `InService`
- [ ] Instância é `t4g.medium` com tipo `spot` (verificar na aba "Instance type")
- [ ] IAM Instance Profile attached (sem `PROVIDER_ACCESS_KEY_ID` no .env)

### Aplicação
- [ ] `docker ps` na instância mostra 4 containers `Up`
- [ ] `curl http://127.0.0.1:3000/api` retorna HTTP 200
- [ ] Cloudflare Tunnel: dashboard mostra conexão `HEALTHY`
- [ ] Endpoint público da API responde via domínio Cloudflare
- [ ] Gerar um currículo completo via `/canvas` (smoke test funcional)
- [ ] Webhook Mercado Pago funcionando (testar com pagamento sandbox)

### Segurança
- [ ] `PROVIDER_ACCESS_KEY_ID` NÃO está no .env gerado
- [ ] `.env` contém `AWS_REGION` e nomes das tabelas (vindos do SSM)
- [ ] SSM parâmetros SecureString não aparecem em texto claro nos logs

### Auto-healing
- [ ] Terminar instância manualmente via console AWS
- [ ] Confirmar que ASG sobe nova instância em < 8 min
- [ ] Confirmar que API volta ao ar sem intervenção manual

---

## Custo Final Estimado

| Recurso | Cenário Spot | Cenário Fallback On-Demand |
|---|---|---|
| EC2 `t4g.medium` Spot | ~R$ 52 | — |
| EC2 `t4g.small` On-Demand | — | ~R$ 71 |
| EBS gp3 30 GB (sempre) | ~R$ 14 | ~R$ 14 |
| DynamoDB On-Demand | ~R$ 3 | ~R$ 3 |
| S3 + transferência | ~R$ 4 | ~R$ 4 |
| SSM Parameter Store | R$ 0 | R$ 0 |
| **TOTAL** | **~R$ 73** | **~R$ 92** |

> [!TIP]
> O SSM Standard tier (até 10.000 parâmetros) é **gratuito**. Nenhum custo adicional pelos ~40 parâmetros do projeto.
