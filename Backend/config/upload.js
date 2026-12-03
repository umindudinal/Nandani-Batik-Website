import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isVercel = Boolean(process.env.VERCEL);

// Ensure uploads folder exists locally (Vercel serverless uses memory storage)
export const uploadsDir = isVercel
  ? path.join('/tmp', 'nandani-uploads')
  : path.join(__dirname, '..', 'uploads');

if (!isVercel && !fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
  } catch (err) {
    console.warn('Could not initialize local uploads directory:', err.message);
  }
}

// Use memory storage on Vercel serverless to avoid disk issues; disk storage locally
export const storage = isVercel
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, uploadsDir);
      },
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e6);
        cb(null, 'saree-' + uniqueSuffix + ext);
      },
    });

export const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
});
