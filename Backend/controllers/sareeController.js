import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabase, isSupabaseConfigured, getLocalDb, saveLocalDb } from '../config/db.js';
import { mapDbSareeToJs, mapJsSareeToDb } from '../utils/mappers.js';
import {
  getColomboDateKey,
  getNextSequenceFromRefs,
  formatSequentialReference,
} from '../utils/referenceGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CACHE_SNAPSHOT_PATH = path.join(__dirname, '..', 'data', 'sarees_cache.json');
const CACHE_FRESH_TTL_MS = 5000;

let sareesCache = {
  data: null,
  updatedAt: 0,
};

function readCacheSnapshot() {
  if (Array.isArray(sareesCache.data)) return sareesCache.data;
  try {
    if (fs.existsSync(CACHE_SNAPSHOT_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(CACHE_SNAPSHOT_PATH, 'utf8'));
      if (Array.isArray(parsed)) {
        sareesCache.data = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore disk cache read errors (e.g. serverless)
  }
  return null;
}

function writeCacheSnapshot(list) {
  if (!Array.isArray(list)) return;
  sareesCache = { data: list, updatedAt: Date.now() };
  try {
    fs.writeFileSync(CACHE_SNAPSHOT_PATH, JSON.stringify(list));
  } catch {
    // Ignore disk cache write errors on read-only filesystems
  }
}

function upsertCachedSaree(saree) {
  if (!saree) return;
  const current = readCacheSnapshot() || [];
  const next = [saree, ...current.filter((item) => item.id !== saree.id)];
  writeCacheSnapshot(next);
}

function removeCachedSaree(id) {
  const current = readCacheSnapshot();
  if (!current) return;
  writeCacheSnapshot(current.filter((item) => item.id !== id));
}

function applySareeFilters(items, queryParams = {}) {
  const { category, fabricType, designType, colourType, mainColour, inStock, search } = queryParams;
  let result = Array.isArray(items) ? [...items] : [];

  if (category && category !== 'all') {
    result = result.filter((s) => s.category === category || s.fabricType === category);
  }
  if (fabricType && fabricType !== 'all') {
    result = result.filter((s) => s.fabricType === fabricType || s.categoryLabel === fabricType);
  }
  if (designType && designType !== 'all') {
    result = result.filter((s) => s.designType === designType);
  }
  if (colourType && colourType !== 'all') {
    result = result.filter((s) => s.colourType === colourType);
  }
  if (mainColour && mainColour !== 'all') {
    result = result.filter((s) => s.mainColour === mainColour || s.primaryColor === mainColour);
  }
  if (inStock !== undefined) {
    result = result.filter((s) => String(s.inStock) === String(inStock));
  }
  if (search) {
    const s = search.toLowerCase();
    result = result.filter(
      (item) =>
        (item.name && item.name.toLowerCase().includes(s)) ||
        (item.sinhalaName && item.sinhalaName.toLowerCase().includes(s)) ||
        (item.fabricType && item.fabricType.toLowerCase().includes(s)) ||
        (item.designType && item.designType.toLowerCase().includes(s)) ||
        (item.colourType && item.colourType.toLowerCase().includes(s)) ||
        (item.mainColour && item.mainColour.toLowerCase().includes(s)) ||
        (item.fabric && item.fabric.toLowerCase().includes(s))
    );
  }
  return result;
}

// 1. List All Sarees (with filters)
export async function getSarees(req, res) {
  try {
    if (isSupabaseConfigured() && supabase) {
      // Serve immediately if fetched very recently
      if (sareesCache.data && Date.now() - sareesCache.updatedAt < CACHE_FRESH_TTL_MS) {
        res.set('X-Data-Source', 'memory-cache');
        return res.json(applySareeFilters(sareesCache.data, req.query));
      }

      try {
        const { data, error } = await supabase
          .from('sarees')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        const mappedAll = (data || []).map(mapDbSareeToJs);
        writeCacheSnapshot(mappedAll);
        res.set('X-Data-Source', 'supabase');
        return res.json(applySareeFilters(mappedAll, req.query));
      } catch (supabaseErr) {
        console.warn('Supabase getSarees failed/timed out, checking cache fallback:', supabaseErr.message);
        const snapshot = readCacheSnapshot();
        if (snapshot) {
          res.set('X-Data-Source', 'stale-cache');
          return res.json(applySareeFilters(snapshot, req.query));
        }
        const localFallback = getLocalDb().sarees || [];
        res.set('X-Data-Source', 'local-fallback');
        return res.json(applySareeFilters(localFallback, req.query));
      }
    }

    // Local DB fallback
    const db = getLocalDb();
    res.json(applySareeFilters(db.sarees || [], req.query));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function findSareeRecordById(id) {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase.from('sarees').select('*').eq('id', id).single();
      if (error) throw error;
      return mapDbSareeToJs(data);
    } catch {
      const snapshot = readCacheSnapshot();
      return snapshot?.find((s) => s.id === id) || null;
    }
  }

  const db = getLocalDb();
  return (db.sarees || []).find((s) => s.id === id) || null;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 2. Get Single Saree
export async function getSareeById(req, res) {
  try {
    const item = await findSareeRecordById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Saree not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// OpenGraph Share Preview Page for WhatsApp link cards
export async function shareSareePreview(req, res) {
  try {
    const siteOrigin = (process.env.PUBLIC_SITE_URL || 'https://nandanibatik.vercel.app').replace(
      /\/+$/,
      ''
    );
    const saree = await findSareeRecordById(req.params.id);
    const targetUrl = saree
      ? `${siteOrigin}/saree/${encodeURIComponent(saree.id)}`
      : siteOrigin;

    const title = saree
      ? `${saree.name} — Rs. ${Number(saree.price || 0).toLocaleString()} | Nandani Batik`
      : 'Nandani Batik | Handcrafted Sri Lankan Sarees';
    const description = saree
      ? `${saree.fabric || saree.fabricType || 'Handcrafted Batik Saree'} • Code: ${String(saree.id).toUpperCase()}`
      : 'Authentic handcrafted Normal Voil and Super Voil batik sarees from Sri Lanka.';

    let imageUrl = '';
    const rawImg = String(saree?.image || '').trim();
    if (rawImg && !rawImg.startsWith('data:')) {
      if (rawImg.startsWith('https://') && !rawImg.includes('localhost')) {
        imageUrl = rawImg;
      } else if (rawImg.startsWith('/') && !rawImg.startsWith('/uploads/')) {
        imageUrl = `${siteOrigin}${rawImg.replace(/\s+/g, '%20')}`;
      }
    }

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Nandani Batik" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(targetUrl)}" />
  ${imageUrl ? `<meta property="og:image" content="${escapeHtml(imageUrl)}" />\n  <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />\n  <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />` : ''}
  <meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
</head>
<body>
  <p>Redirecting to <a href="${escapeHtml(targetUrl)}">${escapeHtml(title)}</a>...</p>
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</body>
</html>`;

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    res.status(500).send('Unable to load saree preview');
  }
}

async function resolveNextSareeCode() {
  const dateKey = getColomboDateKey();
  const prefix = `NBS-${dateKey}-`;

  if (isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase
      .from('sarees')
      .select('id')
      .like('id', `${prefix}%`);
    if (error) throw error;
    const nextSeq = getNextSequenceFromRefs(
      (data || []).map((row) => row.id),
      prefix
    );
    return formatSequentialReference(prefix, nextSeq);
  }

  const db = getLocalDb();
  const nextSeq = getNextSequenceFromRefs(
    (db.sarees || []).map((s) => s.id),
    prefix
  );
  return formatSequentialReference(prefix, nextSeq);
}

// Next Saree Code Preview (`NBS-YYYYMMDD-001`)
export async function getNextSareeCode(req, res) {
  try {
    const code = await resolveNextSareeCode();
    return res.json({ code });
  } catch (err) {
    console.error('Error computing next saree code:', err);
    res.status(500).json({ error: err.message || 'Unable to generate saree code' });
  }
}

// 3. Create Saree
export async function createSaree(req, res) {
  try {
    const body = req.body;
    const explicitId = body.id ? String(body.id).trim() : '';
    const baseSaree = {
      ...body,
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
      isNew: body.isNew !== undefined ? Boolean(body.isNew) : true,
      isBestseller: body.isBestseller !== undefined ? Boolean(body.isBestseller) : false,
      rating: body.rating || 5.0,
      reviewsCount: body.reviewsCount || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured() && supabase) {
      let data = null;

      for (let attempt = 0; attempt < 5; attempt++) {
        const candidateId =
          attempt === 0 && explicitId ? explicitId : await resolveNextSareeCode();
        const candidateSaree = { ...baseSaree, id: candidateId };
        const dbPayload = mapJsSareeToDb(candidateSaree);
        dbPayload.created_at = candidateSaree.createdAt;

        const insertRes = await supabase.from('sarees').insert([dbPayload]).select().single();

        if (!insertRes.error) {
          data = insertRes.data;
          break;
        }

        // If duplicate primary key on auto-generated code, regenerate next sequence and retry
        if (insertRes.error.code === '23505' && attempt < 4) {
          continue;
        }

        // If Supabase table is missing the newly added taxonomy columns, retry gracefully
        if (insertRes.error.message && insertRes.error.message.includes('schema cache')) {
          console.warn('Supabase schema cache notice: columns missing in database table. Retrying with legacy columns...');
          const fallbackPayload = { ...dbPayload };
          delete fallbackPayload.fabric_type;
          delete fallbackPayload.design_type;
          delete fallbackPayload.colour_type;
          delete fallbackPayload.main_colour;
          const retry = await supabase.from('sarees').insert([fallbackPayload]).select().single();
          if (!retry.error) {
            const mapped = {
              ...mapDbSareeToJs(retry.data),
              fabricType: candidateSaree.fabricType,
              designType: candidateSaree.designType,
              colourType: candidateSaree.colourType,
              mainColour: candidateSaree.mainColour,
            };
            upsertCachedSaree(mapped);
            return res.status(201).json(mapped);
          }
        }
        throw insertRes.error;
      }

      const mapped = mapDbSareeToJs(data);
      upsertCachedSaree(mapped);
      return res.status(201).json(mapped);
    }

    // Local DB
    const db = getLocalDb();
    const fallbackId = await resolveNextSareeCode();
    const newSaree = {
      ...baseSaree,
      id: explicitId || fallbackId,
    };
    db.sarees.unshift(newSaree);
    saveLocalDb(db);
    res.status(201).json(newSaree);
  } catch (err) {
    console.error('Error creating saree:', err);
    res.status(500).json({ error: err.message });
  }
}

// 4. Update Saree
export async function updateSaree(req, res) {
  try {
    const { id } = req.params;
    const body = req.body;

    if (isSupabaseConfigured() && supabase) {
      const dbPayload = mapJsSareeToDb({ ...body, id });
      let { data, error } = await supabase
        .from('sarees')
        .update(dbPayload)
        .eq('id', id)
        .select()
        .single();
      if (error) {
        if (error.message && error.message.includes('schema cache')) {
          console.warn('Supabase schema cache notice in update. Retrying with legacy columns...');
          const fallbackPayload = { ...dbPayload };
          delete fallbackPayload.fabric_type;
          delete fallbackPayload.design_type;
          delete fallbackPayload.colour_type;
          delete fallbackPayload.main_colour;
          const retry = await supabase
            .from('sarees')
            .update(fallbackPayload)
            .eq('id', id)
            .select()
            .single();
          if (!retry.error) {
            const mapped = {
              ...mapDbSareeToJs(retry.data),
              fabricType: body.fabricType,
              designType: body.designType,
              colourType: body.colourType,
              mainColour: body.mainColour,
            };
            upsertCachedSaree(mapped);
            return res.json(mapped);
          }
        }
        throw error;
      }
      const mapped = mapDbSareeToJs(data);
      upsertCachedSaree(mapped);
      return res.json(mapped);
    }

    // Local DB
    const db = getLocalDb();
    const index = db.sarees.findIndex((s) => s.id === id);
    if (index === -1) return res.status(404).json({ error: 'Saree not found' });

    db.sarees[index] = {
      ...db.sarees[index],
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    saveLocalDb(db);
    res.json(db.sarees[index]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 5. Quick Toggle Saree Field
export async function toggleSaree(req, res) {
  try {
    const { id } = req.params;
    const { field, value } = req.body; // e.g. field: 'inStock', value: false

    if (!['inStock', 'isBestseller', 'isNew'].includes(field)) {
      return res.status(400).json({ error: 'Invalid toggle field' });
    }

    if (isSupabaseConfigured() && supabase) {
      const dbFieldMap = {
        inStock: 'in_stock',
        isBestseller: 'is_bestseller',
        isNew: 'is_new',
      };
      const dbField = dbFieldMap[field];
      const { data, error } = await supabase
        .from('sarees')
        .update({ [dbField]: value, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      const mapped = mapDbSareeToJs(data);
      upsertCachedSaree(mapped);
      return res.json(mapped);
    }

    const db = getLocalDb();
    const saree = db.sarees.find((s) => s.id === id);
    if (!saree) return res.status(404).json({ error: 'Saree not found' });

    saree[field] = value;
    saree.updatedAt = new Date().toISOString();
    saveLocalDb(db);
    res.json(saree);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 6. Delete Saree
export async function deleteSaree(req, res) {
  try {
    const { id } = req.params;

    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('sarees').delete().eq('id', id);
      if (error) throw error;
      removeCachedSaree(id);
      return res.json({ success: true, message: `Saree ${id} deleted successfully` });
    }

    const db = getLocalDb();
    db.sarees = db.sarees.filter((s) => s.id !== id);
    saveLocalDb(db);
    res.json({ success: true, message: `Saree ${id} deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
