import { supabase, isSupabaseConfigured, getLocalDb, saveLocalDb } from '../config/db.js';

function mapAdminResponse(admin) {
  return {
    id: admin.id,
    username: admin.username,
    email: admin.email || '',
    fullName: admin.full_name || admin.fullName || 'Administrator',
    role: admin.role || 'Administrator',
  };
}

/** Verify admin credentials against the Supabase `admins` table (with local DB fallback). */
export async function loginAdmin(req, res) {
  try {
    const cleanUser = (req.body?.username || '').trim();
    const password = req.body?.password || '';

    if (!cleanUser || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    if (isSupabaseConfigured() && supabase) {
      let { data: admin, error } = await supabase
        .from('admins')
        .select('*')
        .ilike('username', cleanUser)
        .maybeSingle();

      if (!error && !admin) {
        const byEmail = await supabase
          .from('admins')
          .select('*')
          .ilike('email', cleanUser)
          .maybeSingle();
        admin = byEmail.data;
        error = byEmail.error;
      }

      if (error) {
        const msg = error.message || '';
        if (
          error.code === '42P01' ||
          error.code === 'PGRST205' ||
          msg.includes('admins') ||
          msg.includes('schema cache')
        ) {
          return res.status(503).json({
            error: 'Admin table is not set up in Supabase yet. Run the admins SQL setup in Supabase SQL Editor.',
          });
        }
        throw error;
      }

      if (!admin || admin.password !== password) {
        return res.status(401).json({
          error: 'Invalid username/email or password. Please verify your credentials.',
        });
      }

      if (admin.is_active === false) {
        return res.status(403).json({ error: 'This admin account has been disabled.' });
      }

      // Record last login timestamp cleanly without failing login on non-critical write issues
      try {
        await supabase
          .from('admins')
          .update({ last_login_at: new Date().toISOString(), updated_at: new Date().toISOString() })
          .eq('id', admin.id);
      } catch {
        // Ignore non-critical timestamp update error
      }

      return res.json({
        success: true,
        admin: mapAdminResponse(admin),
        token: `nb_admin_${Date.now()}`,
      });
    }

    // Local DB fallback when Supabase is not configured
    const db = getLocalDb();
    if (!Array.isArray(db.admins) || db.admins.length === 0) {
      db.admins = [
        {
          id: 'admin-local-1',
          username: 'admin',
          email: 'admin@nandanibatik.lk',
          password: process.env.ADMIN_PASSWORD || 'nandani2026',
          fullName: 'Nandani Batik Admin',
          role: 'Administrator',
          isActive: true,
        },
      ];
      saveLocalDb(db);
    }

    const lower = cleanUser.toLowerCase();
    const matched = db.admins.find(
      (a) =>
        (a.username && a.username.toLowerCase() === lower) ||
        (a.email && a.email.toLowerCase() === lower)
    );

    if (!matched || matched.password !== password) {
      return res.status(401).json({
        error: 'Invalid username/email or password. Please verify your credentials.',
      });
    }

    return res.json({
      success: true,
      admin: mapAdminResponse(matched),
      token: `nb_admin_${Date.now()}`,
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Authentication service error. Please try again.' });
  }
}
