/**
 * AWS Lambda Handler for LensPod Studio CRM API (API Gateway HTTP API v2)
 * Can be backed by S3 state object or DynamoDB table.
 */
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({});
const STATE_BUCKET = process.env.STATE_BUCKET;
const STATE_KEY = 'studio-data/db.json';

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || event.httpMethod || 'GET';
  const rawPath = event.rawPath || event.path || '/';

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (rawPath.endsWith('/api/health')) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ status: 'ok', runtime: 'aws-lambda' }),
    };
  }

  if (rawPath.endsWith('/api/state') && method === 'GET') {
    try {
      const resp = await s3.send(
        new GetObjectCommand({ Bucket: STATE_BUCKET, Key: STATE_KEY })
      );
      const bodyStr = await resp.Body.transformToString();
      return { statusCode: 200, headers, body: bodyStr };
    } catch {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ message: 'No persisted state yet' }),
      };
    }
  }

  if (rawPath.endsWith('/api/state') && method === 'PUT') {
    await s3.send(
      new PutObjectCommand({
        Bucket: STATE_BUCKET,
        Key: STATE_KEY,
        Body: event.body,
        ContentType: 'application/json',
      })
    );
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  }

  return {
    statusCode: 404,
    headers,
    body: JSON.stringify({ error: 'Route not found' }),
  };
};
