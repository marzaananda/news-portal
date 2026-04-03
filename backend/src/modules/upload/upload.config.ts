// src/modules/upload/upload.config.ts
import { diskStorage } from 'multer';
import { extname } from 'path';

// Generate unique filename tanpa uuid
const generateFilename = (originalname: string) => {
  const timestamp = Date.now();
  const random = Math.round(Math.random() * 1e9);
  const extension = extname(originalname);
  return `${timestamp}-${random}${extension}`;
};

export const storageConfig = diskStorage({
  destination: (req, file, cb) => {
    let folder = 'uploads';
    
    // Tentukan folder berdasarkan tipe upload
    if (req.url.includes('article')) {
      folder = 'uploads/articles';
    } else if (req.url.includes('avatar')) {
      folder = 'uploads/avatars';
    }
    
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueName = generateFilename(file.originalname);
    cb(null, uniqueName);
  }
});

export const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
  ];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images are allowed'), false);
  }
};

export const limits = {
  fileSize: 5 * 1024 * 1024 // 5MB
};