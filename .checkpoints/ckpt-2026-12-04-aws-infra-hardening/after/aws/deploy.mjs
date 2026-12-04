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
 *
 * In CI prefer GitHub OIDC (no static keys) — see .github/workflows/deploy.yml.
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
const UPLOAD_CONCURRENCY = Number(process.env.UPLOAD_CONCURRENCY || 10);

// CloudFront creation regularly exceeds 15 minutes on a first deploy.
const STACK_WAIT_SECONDS = Number(process.env.STACK_WAIT_SECONDS || 1800);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

// Stable filenames that must never be cached for a year.
const NEVER_IMMUTABLE = new Set([
  'favicon.ico',
  'favicon.svg',
  'robots.txt',
  'sitemap.xml',
  'manifest.webmanifest',
  'site.webmanifest',
]);

function cacheControlFor(key) {
  if (key.endsWith('.html')) return 'no-cache, no-store, must-revalidate';
  const isHashedAsset = key.startsWith('assets/') && /-[A-Za-z0-9_-]{8,}\./.test(key);
  if (isHashedAsset) return 'public, max-age=31536000, immutable';
  if (NEVER_IMMUTABLE.has(path.posix.basename(key))) return 'public, max-age=3600';
  return 'public, max-age=86400';
}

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

/** Runs `fn` over `items` with at most `limit` promises in flight. */
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      for (;;) {
        const index = cursor++;
        if (index >= items.length) return;
        results[index] = await fn(items[index], index);
      }
    })
  );

  return results;
}

const UNUSABLE_STACK_STATUSES = new Set([
  'ROLLBACK_COMPLETE',
  'ROLLBACK_FAILED',
  'CREATE_FAILED',
  'DELETE_FAILED',
  'UPDATE_ROLLBACK_FAILED',
]);

async function deploy() {
  console.log('🚀 Starting LensPod AWS S3 + CloudFront Deployment...');
  console.log(`📍 Target AWS Region: ${REGION} | Stack: ${STACK_NAME}`);

  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ Build directory dist/ not found. Run "npm run build" first.');
    process.exit(1);
  }
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.error('❌ dist/index.html not found. The build produced no entry point.');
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

  let existingStack;
  try {
    const described = await cfn.send(new DescribeStacksCommand({ StackName: STACK_NAME }));
    existingStack = described.Stacks?.[0];
  } catch (err) {
    // Only "stack does not exist" means create; anything else (AccessDenied,
    // throttling, bad credentials) must surface instead of triggering a create.
    if (err.name !== 'ValidationError') throw err;
    existingStack = undefined;
  }

  if (!existingStack) {
    console.log('📦 Creating CloudFormation stack (S3 Bucket + CloudFront OAC + CDN)...');
    await cfn.send(
      new CreateStackCommand({
        StackName: STACK_NAME,
        TemplateBody: templateBody,
        Tags: [{ Key: 'Project', Value: 'lenspod-studio-crm' }],
      })
    );
    console.log(`⏳ Waiting for CloudFront distribution to deploy (up to ${STACK_WAIT_SECONDS / 60} mins)...`);
    await waitUntilStackCreateComplete(
      { client: cfn, maxWaitTime: STACK_WAIT_SECONDS },
      { StackName: STACK_NAME }
    );
  } else {
    if (UNUSABLE_STACK_STATUSES.has(existingStack.StackStatus)) {
      console.error(
        `\n❌ Stack "${STACK_NAME}" is in ${existingStack.StackStatus} and cannot be updated.`
      );
      console.error('Delete it first, then re-run the deploy:');
      console.error(`  aws cloudformation delete-stack --stack-name ${STACK_NAME} --region ${REGION}`);
      process.exit(1);
    }

    console.log(`🔄 Updating existing CloudFormation stack (${existingStack.StackStatus})...`);
    try {
      await cfn.send(
        new UpdateStackCommand({
          StackName: STACK_NAME,
          TemplateBody: templateBody,
        })
      );
      await waitUntilStackUpdateComplete(
        { client: cfn, maxWaitTime: STACK_WAIT_SECONDS },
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
  const stack = desc.Stacks?.[0];
  const outputs = stack?.Outputs || [];
  const getOutput = (key) => outputs.find((o) => o.OutputKey === key)?.OutputValue;

  const bucketName = getOutput('BucketName');
  const distributionId = getOutput('CloudFrontDistributionId');
  const websiteUrl = getOutput('WebsiteURL');

  if (!bucketName || !distributionId) {
    console.error('❌ Stack outputs BucketName / CloudFrontDistributionId are missing.');
    console.error(`   Check the stack in the console: ${STACK_NAME} (${stack?.StackStatus})`);
    process.exit(1);
  }

  const s3 = new S3Client({ region: REGION });
  const files = getAllFiles(DIST_DIR);

  console.log(
    `📤 Uploading ${files.length} production files to S3 (${bucketName}) with concurrency ${UPLOAD_CONCURRENCY}...`
  );

  let uploaded = 0;
  await mapWithConcurrency(files, UPLOAD_CONCURRENCY, async (file) => {
    const ext = path.extname(file.fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheControl = cacheControlFor(file.key);

    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: file.key,
          Body: fs.readFileSync(file.fullPath),
          ContentType: contentType,
          CacheControl: cacheControl,
        })
      );
    } catch (err) {
      err.message = `Failed to upload ${file.key}: ${err.message}`;
      throw err;
    }

    uploaded += 1;
    if (uploaded % 25 === 0 || uploaded === files.length) {
      console.log(`   ✓ ${uploaded}/${files.length} files uploaded`);
    }
  });
  console.log(`   ✓ All ${files.length} files uploaded`);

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
