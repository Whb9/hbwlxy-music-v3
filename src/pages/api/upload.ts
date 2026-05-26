import type { NextApiRequest, NextApiResponse } from 'next';
import { verifySession } from '@/lib/auth';
import formidable from 'formidable';
import path from 'path';
import type { FileStore } from '@/lib/storage/types';
import { LocalFileStore } from '@/lib/storage/local';

export const config = {
  api: {
    bodyParser: false,
  },
};

let _fileStore: FileStore | undefined;

function getFileStore(): FileStore {
  if (!_fileStore) {
    if (process.env.FILE_STORAGE_BACKEND === 'cos') {
      const { COSFileStore } = require('@/lib/storage/cos');
      _fileStore = new COSFileStore();
    } else {
      _fileStore = new LocalFileStore();
    }
  }
  return _fileStore!;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '方法不允许' });
  }

  if (!verifySession(req)) {
    return res.status(401).json({ error: '未授权，请先登录' });
  }

  const form = formidable({
    maxFileSize: 200 * 1024 * 1024,
  });

  try {
    const [, files] = await form.parse(req);
    const store = getFileStore();
    const uploaded: string[] = [];

    for (const key in files) {
      const fileList = files[key];
      if (!fileList) continue;
      for (const file of fileList) {
        const name = file.newFilename || file.originalFilename || `file-${Date.now()}`;
        const ext = path.extname(file.originalFilename || '');
        const fileName = name.includes(ext) ? name : name + ext;
        const url = await store.save(file.filepath, fileName);
        uploaded.push(url);
      }
    }

    return res.status(200).json({ success: true, files: uploaded });
  } catch (err) {
    return res.status(500).json({ error: String(err) });
  }
}
