# Database Contracts

## 1. Prisma Schema (`schema.prisma`)

This is the single source of truth for the database. Whenever creating Services or Repositories, refer to these models:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                String        @id @default(uuid())
  email             String        @unique
  name              String?
  availableCredits  Int           @default(1)
  resumes           Resume[]
  transactions      Transaction[]
  createdAt         DateTime      @default(now())
}

model Transaction {
  id                String        @id @default(uuid())
  userId            String
  user              User          @relation(fields: [userId], references: [id])
  gatewayReference  String?
  amount            Decimal       @db.Decimal(10, 2)
  creditsGranted    Int
  status            String        // 'PENDING', 'PAID', 'FAILED'
  createdAt         DateTime      @default(now())
}

model Resume {
  id                String        @id @default(uuid())
  userId            String
  user              User          @relation(fields: [userId], references: [id])
  jobDescription    String        @db.Text
  originalContent   String?       @db.Text
  aiGeneratedData   Json?         // Strictly follows the ResumeDataContract
  status            String        // 'PROCESSING', 'AWAITING_REVIEW', 'COMPLETED', 'FAILED'
  hasWatermark      Boolean       @default(true)
  pdfUrl            String?
  executions        WorkflowExecution[]
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
}

model WorkflowExecution {
  id            String         @id
  resumeId      String
  resume        Resume         @relation(fields: [resumeId], references: [id])
  workflowId    String
  triggerSource String
  status        String         // 'RUNNING', 'SUCCESS', 'ERROR'
  startedAt     DateTime       @default(now())
  finishedAt    DateTime?
  logs          ExecutionLog[]
}

model ExecutionLog {
  id          String            @id @default(uuid())
  executionId String
  execution   WorkflowExecution @relation(fields: [executionId], references: [id])
  level       String            // 'INFO', 'WARN', 'ERROR'
  stage       String
  message     String            @db.Text
  createdAt   DateTime          @default(now())
}
```

## 2. AI Output Contract (ResumeDataContract)

This is the EXACT JSON structure the Gemini AI will generate, the n8n webhook will send to NestJS, and Next.js will use to render the editing forms.

**TypeScript Interface:**

```typescript
interface ResumeDataContract {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    linkedinUrl?: string;
    portfolioUrl?: string;
  };
  summary: string; // Tailored to the job description
  experience: Array<{
    id: string; // Generated UUID for React keys
    companyName: string;
    jobTitle: string;
    startDate: string; // Format: MM/YYYY
    endDate: string; // Format: MM/YYYY or "Present"
    description: string[]; // Array of bullet points, heavily optimized with keywords
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    startDate: string;
    endDate: string;
  }>;
  skills: string[]; // Array of ATS keywords extracted/matched
}
```

**Rule for AI Agent:** When building the Frontend forms or Backend validation schemas, you MUST map strictly to this `ResumeDataContract` interface.