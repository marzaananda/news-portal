// backend/src/modules/upload/utils/file-signature.util.ts
import * as fs from 'fs';

const SIGNATURES: Array<{
  type: 'jpeg' | 'png' | 'gif' | 'webp';
  check: (buf: Buffer) => boolean;
}> = [
  {
    type: 'jpeg',
    check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    type: 'png',
    check: (b) =>
      b.length >= 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  {
    type: 'gif',
    check: (b) =>
      b.length >= 6 &&
      b.toString('ascii', 0, 4) === 'GIF8' &&
      (b.toString('ascii', 4, 6) === '7a' || b.toString('ascii', 4, 6) === '9a'),
  },
  {
    type: 'webp',
    check: (b) =>
      b.length >= 12 &&
      b.toString('ascii', 0, 4) === 'RIFF' &&
      b.toString('ascii', 8, 12) === 'WEBP',
  },
];

export function detectImageSignature(filePath: string): string | null {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buffer, 0, 12, 0);
    const slice = buffer.subarray(0, bytesRead);
    const match = SIGNATURES.find((sig) => sig.check(slice));
    return match ? match.type : null;
  } finally {
    fs.closeSync(fd);
  }
}