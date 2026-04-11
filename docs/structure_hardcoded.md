# API Structure (Hard Coded)

```txt
api/
├── .dockerignore
├── .env
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── nest-cli.json
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.build.json
├── tsconfig.json
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── common/
│   │   ├── dto/
│   │   │   └── error-response.dto.ts
│   │   ├── filters/
│   │   │   └── global-exception.filter.ts
│   │   ├── interceptors/
│   │   │   └── http-logging.interceptor.ts
│   │   ├── middleware/
│   │   │   └── request-id.middleware.ts
│   │   └── request-context/
│   │       └── request-context.ts
│   ├── core/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── google.strategy.ts
│   │   │   ├── public.decorator.ts
│   │   │   ├── roles.decorator.ts
│   │   │   ├── dto/
│   │   │   │   └── login.dto.ts
│   │   │   ├── guard/
│   │   │   │   ├── auth.guard.ts
│   │   │   │   ├── auth-payload.interface.ts
│   │   │   │   ├── google-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   └── test/
│   │   │       ├── auth.controller.spec.ts
│   │   │       ├── auth.service.spec.ts
│   │   │       └── roles.guard.spec.ts
│   │   ├── billing/
│   │   │   ├── billing.controller.ts
│   │   │   ├── billing.module.ts
│   │   │   ├── billing.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-checkout.dto.ts
│   │   │   │   └── mercado-pago-webhook.dto.ts
│   │   │   └── test/
│   │   │       └── billing.service.spec.ts
│   │   ├── candidate-profiles/
│   │   │   ├── candidate-profiles.controller.ts
│   │   │   ├── candidate-profiles.module.ts
│   │   │   ├── candidate-profiles.service.ts
│   │   │   ├── dto/
│   │   │   │   └── upsert-candidate-profile.dto.ts
│   │   │   └── entities/
│   │   │       └── candidate-profile.entity.ts
│   │   ├── dashboard/
│   │   │   ├── dashboard.controller.ts
│   │   │   ├── dashboard.module.ts
│   │   │   ├── dashboard.service.ts
│   │   │   └── test/
│   │   │       └── dashboard.service.spec.ts
│   │   ├── resumes/
│   │   │   ├── resumes.controller.ts
│   │   │   ├── resumes.module.ts
│   │   │   ├── resumes.service.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-resume.dto.ts
│   │   │   │   ├── generate-resume.dto.ts
│   │   │   │   └── update-resume.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── resume.entity.ts
│   │   │   └── test/
│   │   │       └── credits.integration.spec.ts
│   │   └── users/
│   │       ├── users.controller.ts
│   │       ├── users.module.ts
│   │       ├── users.service.ts
│   │       ├── dto/
│   │       │   ├── create-user.dto.ts
│   │       │   ├── list-users-query.dto.ts
│   │       │   └── update-me.dto.ts
│   │       ├── entities/
│   │       │   ├── user.entity.ts
│   │       │   └── user-role.enum.ts
│   │       └── test/
│   │           └── users.service.spec.ts
│   ├── infrastructure/
│   │   ├── ai/
│   │   │   ├── ai-gateway.service.ts
│   │   │   ├── ai.module.ts
│   │   │   ├── ai.service.ts
│   │   │   ├── extraction-agent/
│   │   │   │   ├── extract-cv.types.ts
│   │   │   │   └── extraction-agent.service.ts
│   │   │   ├── optimization-agent.service.ts
│   │   │   ├── pdf-text-extractor.service.ts
│   │   │   └── resume-data-normalize.ts
│   │   ├── aws/
│   │   │   └── s3/
│   │   │       ├── aws.module.ts
│   │   │       ├── s3.service.ts
│   │   │       └── test/
│   │   │           └── s3.service.spec.ts
│   │   ├── database/
│   │   │   └── dynamodb.module.ts
│   │   ├── renderer/
│   │   │   ├── dto/
│   │   │   │   ├── error-response.dto.ts
│   │   │   │   ├── render-resume-pdf-response.dto.ts
│   │   │   │   └── render-resume-pdf.dto.ts
│   │   │   ├── gotenberg-pdf.service.ts
│   │   │   ├── pdf-renderer.service.spec.ts
│   │   │   ├── pdf-renderer.service.ts
│   │   │   ├── pdf-renderer.types.ts
│   │   │   ├── renderer.controller.ts
│   │   │   ├── renderer.module.ts
│   │   │   ├── resume-html-renderer.service.spec.ts
│   │   │   ├── resume-html-renderer.service.ts
│   │   │   └── templates/
│   │   │       └── harvard.template.html
│   │   └── storage/
│   │       └── files/
│   │           ├── dto/
│   │           │   └── get-presigned-file.dto.ts
│   │           ├── files.controller.ts
│   │           ├── files.module.ts
│   │           └── files.service.ts
│   └── types/
│       └── express.d.ts
└── test/
    ├── app.e2e-spec.ts
    ├── billing.e2e-spec.ts
    ├── jest-e2e.json
    ├── renderer.e2e-spec.ts
    └── resumes-generate.e2e-spec.ts
```

Observação: estrutura em hard code baseada no estado atual da pasta api, ignorando node_modules, dist e .git.