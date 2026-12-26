import fs from 'fs';
import { supabase, isSupabaseConfigured, uploadImageToSupabase } from '../config/db.js';

// Upload image handler (Supabase Storage with Local Disk Fallback)
export async function uploadImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    // Try uploading to Supabase Storage if configured
    if (isSupabaseConfigured() && supabase) {
      try {
        const fileBuffer = req.file.buffer || fs.readFileSync(req.file.path);
        const folderPrefix = req.body?.folder === 'bank-slips' ? 'bank-slips' : '';
        const publicUrl = await uploadImageToSupabase(
          fileBuffer,
          req.file.originalname,
          req.file.mimetype,
          folderPrefix
        );
        // Clean up temp local file when present
        if (req.file.path) {
          fs.unlink(req.file.path, () => {});
        }
        return res.json({ url: publicUrl, storage: 'supabase' });
      } catch (uploadErr) {
        console.warn('Supabase storage upload failed:', uploadErr.message);
        if (process.env.VERCEL) {
          return res.status(502).json({
            error: `Supabase Storage upload failed: ${uploadErr.message}`,
          });
        }
      }
    }

    if (process.env.VERCEL || !req.file.filename) {
      return res.status(500).json({
        error: 'Supabase Storage is required for uploads in production.',
      });
    }

    // Fallback: Return local upload URL
    const PORT = process.env.PORT || 5000;
    const localUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    res.json({ url: localUrl, storage: 'local' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
