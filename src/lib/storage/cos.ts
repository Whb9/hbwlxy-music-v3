import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { FileStore } from './types';

function getEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`缺少环境变量: ${name}`);
  return val;
}

// ─── COS request signing ──────────────────────────────────

function sha1(data: string | Buffer): string {
  return crypto.createHash('sha1').update(data).digest('hex');
}

function hmacSha1(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha1', key).update(data).digest();
}

function cosSign(
  method: string,
  key: string,
  secretId: string,
  secretKey: string,
  bucket: string,
  region: string,
  headers: Record<string, string>,
  expireSeconds = 600,
): string {
  const host = `${bucket}.cos.${region}.myqcloud.com`;
  const pathname = `/${key}`;
  const now = Math.floor(Date.now() / 1000);
  const expire = now + expireSeconds;

  const signTime = `${now};${expire}`;
  const httpString = `${method.toLowerCase()}\n${pathname}\n\nhost=${host}\n`;
  const stringToSign = `sha1\n${signTime}\n${sha1(httpString)}\n`;

  const signKey = hmacSha1(hmacSha1(secretKey, signTime), 'cos');
  const signature = hmacSha1(signKey, stringToSign).toString('hex');

  return [
    `q-sign-algorithm=sha1`,
    `q-ak=${secretId}`,
    `q-sign-time=${signTime}`,
    `q-key-time=${signTime}`,
    `q-header-list=host`,
    `q-url-param-list=`,
    `q-signature=${signature}`,
  ].join('&');
}

async function cosPutObject(
  localPath: string,
  remoteKey: string,
  contentType: string,
): Promise<string> {
  const secretId = getEnv('COS_SECRET_ID');
  const secretKey = getEnv('COS_SECRET_KEY');
  const bucket = getEnv('COS_BUCKET');
  const region = getEnv('COS_REGION');
  const baseUrl = getEnv('COS_BASE_URL').replace(/\/$/, '');

  const host = `${bucket}.cos.${region}.myqcloud.com`;
  const url = `https://${host}/${remoteKey}`;

  const body = fs.readFileSync(localPath);
  const auth = cosSign('PUT', remoteKey, secretId, secretKey, bucket, region, { host });

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Host: host,
      Authorization: auth,
      'Content-Type': contentType,
      'Content-Length': String(body.length),
    },
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`COS PUT 失败: ${res.status} ${text}`);
  }

  return `${baseUrl}/${remoteKey}`;
}

// ─── COSFileStore ─────────────────────────────────────────

export class COSFileStore implements FileStore {
  async save(sourcePath: string, fileName: string): Promise<string> {
    const ext = path.extname(fileName).toLowerCase();
    const contentType =
      { '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.avi': 'video/x-msvideo',
        '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
        '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
        '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
        '.pdf': 'application/pdf', '.json': 'application/json',
      }[ext] || 'application/octet-stream';

    const key = `uploads/${fileName}`;
    return cosPutObject(sourcePath, key, contentType);
  }

  async delete(_url: string): Promise<void> {
    // COS delete: optional. Skipped for MVP.
  }
}
