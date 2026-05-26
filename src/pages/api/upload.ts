// src/pages/api/upload.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { verifySession } from '@/lib/auth';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '方法不允许' });
  }

  if (!verifySession(req)) {
    return res.status(401).json({ error: '未授权，请先登录' });
  }

  const form = formidable({
    uploadDir: UPLOAD_DIR,
    keepExtensions: true,
    maxFileSize: 200 * 1024 * 1024, // 200MB
  });

  try {
    const [, files] = await form.parse(req);
    const uploaded: string[] = [];

    for (const key in files) {
      const fileList = files[key];
      if (!fileList) continue;
      for (const file of fileList) {
        if (file.newFilename) {
          uploaded.push(`/uploads/${file.newFilename}`);
        }
      }
    }

    return res.status(200).json({ success: true, files: uploaded });
  } catch (err) {
    return res.status(500).json({ error: String(err) });
  }
}
