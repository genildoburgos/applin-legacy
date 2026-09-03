import {
  CreateTableCommand,
  DynamoDBClient,
  ResourceInUseException,
  waitUntilTableExists,
} from '@aws-sdk/client-dynamodb';

const endpoint = process.env.DYNAMODB_ENDPOINT;
const region = process.env.AWS_REGION ?? 'us-east-2';

if (!endpoint) {
  throw new Error('DYNAMODB_ENDPOINT deve ser definido para provisionar o DynamoDB Local.');
}

const client = new DynamoDBClient({
  endpoint,
  region,
  credentials: {
    accessKeyId: process.env.PROVIDER_ACCESS_KEY_ID ?? 'local',
    secretAccessKey: process.env.PROVIDER_SECRET_ACCESS_KEY ?? 'local',
  },
});

const attr = (name, type = 'S') => ({ AttributeName: name, AttributeType: type });
const index = (name, hashKey, rangeKey) => ({
  IndexName: name,
  KeySchema: [
    { AttributeName: hashKey, KeyType: 'HASH' },
    ...(rangeKey ? [{ AttributeName: rangeKey, KeyType: 'RANGE' }] : []),
  ],
  Projection: { ProjectionType: 'ALL' },
});
const table = (name, hashKey, attributes, globalSecondaryIndexes = [], ttl) => ({
  TableName: name,
  BillingMode: 'PAY_PER_REQUEST',
  AttributeDefinitions: attributes,
  KeySchema: [{ AttributeName: hashKey, KeyType: 'HASH' }],
  ...(globalSecondaryIndexes.length ? { GlobalSecondaryIndexes: globalSecondaryIndexes } : {}),
  ...(ttl ? { TimeToLiveSpecification: { AttributeName: ttl, Enabled: true } } : {}),
});
const required = (key) => {
  const value = process.env[key];
  if (!value) throw new Error(`Variável ${key} não foi definida.`);
  return value;
};

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const MAX_ATTEMPTS = 60;
const sendWithRetry = async (command) => {
  let lastError;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      return await client.send(command);
    } catch (error) {
      lastError = error;
      if (attempt < MAX_ATTEMPTS) await sleep(1000);
    }
  }
  throw lastError;
};

const tables = [
  table(required('TABLE_RESUMES'), 'id', [attr('id'), attr('candidateId'), attr('createdAt', 'N')], [index('CandidateIndex', 'candidateId', 'createdAt')]),
  table(required('TABLE_RESUME_ANALYSES'), 'id', [attr('id'), attr('resumeId')], [index('ResumeIndex', 'resumeId')]),
  table(required('TABLE_RESUME_EXTRACTIONS'), 'id', [attr('id')], [], 'ttl'),
  table(required('TABLE_TRANSACTIONS'), 'paymentId', [attr('paymentId')]),
  table(required('TABLE_BILLING_WEBHOOK_INBOX'), 'paymentId', [attr('paymentId'), attr('status'), attr('updatedAt', 'N')], [index('StatusIndex', 'status', 'updatedAt')], 'ttl'),
  table(required('TABLE_LEADS'), 'email', [attr('email')]),
  table(required('TABLE_SERVICES'), 'serviceInstanceId', [attr('serviceInstanceId'), attr('resumeId'), attr('userId'), attr('orderId')], [index('ResumeIdIndex', 'resumeId'), index('UserIndex', 'userId'), index('OrderIdIndex', 'orderId')], 'ttl'),
  table(required('TABLE_SERVICE_DELIVERY_FAILURES'), 'id', [attr('id'), attr('serviceInstanceId')], [index('ServiceInstanceIdIndex', 'serviceInstanceId')], 'ttl'),
];

for (const definition of tables) {
  const startedAt = Date.now();
  try {
    await sendWithRetry(new CreateTableCommand(definition));
    console.log(`Tabela criada: ${definition.TableName}`);
  } catch (error) {
    if (!(error instanceof ResourceInUseException)) throw error;
    console.log(`Tabela já existe: ${definition.TableName}`);
  }
  await waitUntilTableExists(
    { client, maxWaitTime: 30, minDelay: 1, maxDelay: 2 },
    { TableName: definition.TableName },
  );
  console.log(`Duração ${definition.TableName}: ${Date.now() - startedAt} ms`);
}

console.log(`DynamoDB Local provisionado: ${tables.length} tabelas`);
