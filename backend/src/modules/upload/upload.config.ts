// backend/src/modules/upload/upload.config.ts
import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import * as fs from 'fs';

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export const storageConfig = diskStorage({
  destination: (req, _file, cb) => {
    let folder = 'uploads';
    const targetUrl = req.originalUrl || req.url || '';

    if (targetUrl.includes('/article')) {
      folder = 'uploads/articles';
    } else if (targetUrl.includes('/avatar')) {
      folder = 'uploads/avatars';
    }

    fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype];
    if (!ext) {
      return cb(
        new BadRequestException(
          'Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.',
        ),
        '',
      );
    }
    cb(null, `${Date.now()}-${randomUUID()}${ext}`);
  },
});

export const fileFilter = (_req, file, cb) => {
  if (MIME_TO_EXT[file.mimetype]) {
    cb(null, true);
  } else {
    cb(
      new BadRequestException(
        'Invalid file type. Only JPEG, PNG, WebP, and GIF images are allowed.',
      ),
      false,
    );
  }
};

export const limits = {
  fileSize: 5 * 1024 * 1024, // 5MB
  files: 1,
};