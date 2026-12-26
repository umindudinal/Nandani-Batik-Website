import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl &&
    supabaseUrl.startsWith('https://') &&
    supabaseKey &&
    supabaseKey.length > 20
  );
};

const SUPABASE_TIMEOUT_MS = Number(process.env.SUPABASE_TIMEOUT_MS) || 20000;

const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('Supabase request timed out')), SUPABASE_TIMEOUT_MS);

  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort(options.signal.reason);
    } else {
      options.signal.addEventListener('abort', () => controller.abort(options.signal.reason), { once: true });
    }
  }

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
};

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
      global: { fetch: fetchWithTimeout },
    })
  : null;

/**
 * Upload an image or receipt file buffer to Supabase Storage 'saree-images' bucket
 */
export async function uploadImageToSupabase(fileBuffer, fileName, mimeType, folderPrefix = '') {
  if (!supabase) {
    throw new Error('Supabase is not configured yet');
  }

  const cleanBaseName = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const cleanPrefix = folderPrefix ? `${folderPrefix.replace(/^\/+|\/+$/g, '')}/` : '';
  const storagePath = `${cleanPrefix}${cleanBaseName}`;
  const bucketName = 'saree-images';

  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(storagePath, fileBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    console.error('Supabase storage upload error:', error);
    throw error;
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucketName)
    .getPublicUrl(data.path);

  return publicUrlData.publicUrl;
}
