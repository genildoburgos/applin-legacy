import { DynamoDBClient, ScanCommand } from '@aws-sdk/client-dynamodb';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

const dynamo = new DynamoDBClient({});
const s3 = new S3Client({});
const tables = ['candidate_profiles', 'resumes', 'transactions'];
const suspiciousDomains = ['@example.com', '@test.com', '@mailinator.com'];

function isSuspicious(item: Record<string, { S?: string }>): string | undefined {
  const values = Object.values(item).map((value) => value.S ?? '').join(' ').toLowerCase();
  if (values.includes('anon_test')) return 'anon_test userId prefix';
  const domain = suspiciousDomains.find((candidate) => values.includes(candidate));
  return domain ? `fictitious email domain ${domain}` : undefined;
}

async function main(): Promise<void> {
  const findings: Array<Record<string, string>> = [];
  for (const tableName of tables) {
    const result = await dynamo.send(new ScanCommand({ TableName: tableName }));
    for (const item of result.Items ?? []) {
      const criterion = isSuspicious(item);
      if (criterion) findings.push({ resource: 'dynamodb', table: tableName, primaryKey: item.id?.S ?? 'unknown', criterion, createdAt: item.createdAt?.S ?? 'unknown' });
    }
  }

  const bucket = process.env.AWS_S3_BUCKET;
  if (bucket) {
    const objects = await s3.send(new ListObjectsV2Command({ Bucket: bucket }));
    for (const object of objects.Contents ?? []) {
      if (object.Key?.toLowerCase().includes('test')) findings.push({ resource: 's3', bucket, primaryKey: object.Key, criterion: 'test-like object key', createdAt: object.LastModified?.toISOString() ?? 'unknown' });
    }
  }

  if (findings.length === 0) console.log('no test data found');
  else console.log(JSON.stringify(findings, null, 2));
}

void main();
