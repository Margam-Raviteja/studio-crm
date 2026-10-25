#!/usr/bin/env node
/**
 * Zero-CLI AWS S3 + CloudFront Deployer for LensPod Studio CRM
 * Uses official @aws-sdk v3 packages directly from Node.js.
 *
 * Usage:
 *   export AWS_ACCESS_KEY_ID="AKIA..."
 *   export AWS_SECRET_ACCESS_KEY="..."
 *   export AWS_REGION="ap-south-1" # Mumbai (default)
 *   npm run deploy:aws
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CloudFormationClient,
  CreateStackCommand,
  DescribeStacksCommand,
  UpdateStackCommand,
  waitUntilStackCreateComplete,
  waitUntilStackUpdateComplete,
} from '@aws-sdk/client-cloudformation';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { CloudFrontClient, CreateInvalidationCommand } from '@aws-sdk/client-cloudfront';
import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const TEMPLATE_PATH = path.join(__dirname, 'cloudformation-s3-cloudfront.yaml');

const REGION = process.env.AWS_REGION || 'ap-south-1';
const STACK_NAME = process.env.AWS_STACK_NAME || 'lenspod-studio-crm-prod';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function getAllFiles(dir, baseDir = dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, baseDir));
    } else {
      results.push({
        fullPath,
        key: path.relative(baseDir, fullPath).split(path.sep).join('/'),
      });
    }
  }
  return results;
}

async function deploy() {
  console.log('🚀 Starting LensPod AWS S3 + CloudFront Deployment...');
  console.log(`📍 Target AWS Region: ${REGION} | Stack: ${STACK_NAME}`);

  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ Build directory dist/ not found. Run "npm run build" first.');
    process.exit(1);
  }

  const sts = new STSClient({ region: REGION });
  try {
    const identity = await sts.send(new GetCallerIdentityCommand({}));
    console.log(`✅ Authenticated with AWS Account: ${identity.Account} (${identity.Arn})`);
  } catch (err) {
    console.error('\n❌ AWS Credentials not configured yet.');
    console.error('To deploy to your AWS account, export your credentials and re-run:');
    console.error('  export AWS_ACCESS_KEY_ID="your_access_key"');
    console.error('  export AWS_SECRET_ACCESS_KEY="your_secret_key"');
    console.error('  export AWS_REGION="ap-south-1"');
    console.error('  npm run deploy:aws\n');
    process.exit(1);
  }

  const cfn = new CloudFormationClient({ region: REGION });
  const templateBody = fs.readFileSync(TEMPLATE_PATH, 'utf-8');

  let stackExists = false;
  try {
    await cfn.send(new DescribeStacksCommand({ StackName: STACK_NAME }));
    stackExists = true;
  } catch {
    stackExists = false;
  }

  if (!stackExists) {
    console.log('📦 Creating CloudFormation stack (S3 Bucket + CloudFront OAC + CDN)...');
    await cfn.send(
      new CreateStackCommand({
        StackName: STACK_NAME,
        TemplateBody: templateBody,
      })
    );
    console.log('⏳ Waiting for CloudFront distribution to deploy (typically 3-5 mins)...');
    await waitUntilStackCreateComplete(
      { client: cfn, maxWaitTime: 900 },
      { StackName: STACK_NAME }
    );
  } else {
    console.log('🔄 Updating existing CloudFormation stack...');
    try {
      await cfn.send(
        new UpdateStackCommand({
          StackName: STACK_NAME,
          TemplateBody: templateBody,
        })
      );
      await waitUntilStackUpdateComplete(
        { client: cfn, maxWaitTime: 900 },
        { StackName: STACK_NAME }
      );
    } catch (err) {
      if (!String(err.message).includes('No updates are to be performed')) {
        throw err;
      }
      console.log('ℹ️ Infrastructure stack is already up to date.');
    }
  }

  const desc = await cfn.send(new DescribeStacksCommand({ StackName: STACK_NAME }));
  const outputs = desc.Stacks[0].Outputs || [];
  const getOutput = (key) => outputs.find((o) => o.OutputKey === key)?.OutputValue;

  const bucketName = getOutput('BucketName');
  const distributionId = getOutput('CloudFrontDistributionId');
  const websiteUrl = getOutput('WebsiteURL');

  const s3 = new S3Client({ region: REGION });
  const files = getAllFiles(DIST_DIR);

  console.log(`📤 Uploading ${files.length} production files to S3 (${bucketName})...`);
  for (const file of files) {
    const ext = path.extname(file.fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isHtml = ext === '.html';

    await s3.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: file.key,
        Body: fs.readFileSync(file.fullPath),
        ContentType: contentType,
        CacheControl: isHtml
          ? 'no-cache, no-store, must-revalidate'
          : 'public, max-age=31536000, immutable',
      })
    );
    console.log(`   ✓ ${file.key}`);
  }

  const cf = new CloudFrontClient({ region: REGION });
  console.log(`⚡ Invalidating CloudFront edge cache (${distributionId})...`);
  await cf.send(
    new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        CallerReference: `deploy-${Date.now()}`,
        Paths: { Quantity: 1, Items: ['/*'] },
      },
    })
  );

  console.log('\n🎉 Deployment Complete!');
  console.log(`🌐 Live AWS CloudFront URL: ${websiteUrl}`);
}

deploy().catch((err) => {
  console.error('❌ Deployment failed:', err);
  process.exit(1);
});
