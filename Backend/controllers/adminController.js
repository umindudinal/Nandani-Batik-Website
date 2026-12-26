import { supabase, isSupabaseConfigured, getLocalDb, saveLocalDb } from '../config/db.js';

function mapAdminResponse(admin) {
  return {
    id: admin.id,
    username: admin.username,
    email: admin.email || '',
    fullName: admin.full_name || admin.fullName || 'Administrator',
    role: admin.role || 'Administrator',
    isActive: admin.is_active !== undefined ? admin.is_active !== false : admin.isActive !== false,
    lastLoginAt: admin.last_login_at || admin.lastLoginAt || null,
    createdAt: admin.created_at || admin.createdAt || null,
    updatedAt: admin.updated_at || admin.updatedAt || null,
  };
}

async function findSupabaseAdmin({ id, username, email }) {
  if (id) {
    const { data, error } = await supabase.from('admins').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    if (data) return data;
  }
  if (username) {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .ilike('username', username)
      .maybeSingle();
    if (error) throw error;
    if (data) return data;
  }
  if (email) {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .ilike('email', email)
      .maybeSingle();
    if (error) throw error;
    if (data) return data;
  }
  return null;
}

function isMissingAdminsTableError(error) {
  if (!error) return false;
  const msg = (error.message || '').toLowerCase();
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    msg.includes('admins') ||
    msg.includes('schema cache')
  );
}

/** Check whether at least one admin exists so Dashboard knows to show Login vs Registration. */
export async function getAdminStatus(req, res) {
  try {
    if (isSupabaseConfigured() && supabase) {
      const { count, error } = await supabase
        .from('admins')
        .select('id', { count: 'exact', head: true });

      if (error) {
        if (isMissingAdminsTableError(error)) {
          return res.json({
            hasAdmin: true,
            tableMissing: true,
            error: 'Admin table is not created in Supabase yet.',
          });
        }
        throw error;
      }

      const total = count || 0;
      return res.json({
        hasAdmin: total > 0,
        count: total,
        tableMissing: false,
      });
    }

    const db = getLocalDb();
    const list = Array.isArray(db.admins) ? db.admins : [];
    return res.json({
      hasAdmin: list.length > 0,
      count: list.length,
      tableMissing: false,
    });
  } catch (err) {
    console.error('Admin status check error:', err);
    res.status(500).json({ error: 'Unable to check admin status.' });
  }
}

/** Validate strong password policy for admin registration. */
function getPasswordValidationError(password) {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter (A-Z).';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter (a-z).';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one number (0-9).';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must include at least one special character (e.g. !@#$%^&*).';
  }
  return null;
}

/** Register the first Master Admin account (locked once at least one admin exists). */
export async function registerAdmin(req, res) {
  try {
    const cleanFullName = (req.body?.fullName || '').trim();
    const cleanUsername = (req.body?.username || '').trim();
    const cleanEmail = (req.body?.email || '').trim().toLowerCase();
    const password = req.body?.password || '';

    if (!cleanFullName || !cleanUsername || !cleanEmail || !password) {
      return res.status(400).json({
        error: 'Full name, username, email, and password are required.',
      });
    }

    if (cleanUsername.length < 3) {
      return res.status(400).json({
        error: 'Username must be at least 3 characters long.',
      });
    }

    const passwordError = getPasswordValidationError(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    if (isSupabaseConfigured() && supabase) {
      const { count, error: countErr } = await supabase
        .from('admins')
        .select('id', { count: 'exact', head: true });

      if (countErr) {
        if (isMissingAdminsTableError(countErr)) {
          return res.status(503).json({
            error: 'Admin table is not set up in Supabase yet. Run the admins SQL setup in Supabase SQL Editor.',
          });
        }
        throw countErr;
      }

      if ((count || 0) > 0) {
        return res.status(403).json({
          error: 'An admin account already exists. Public admin registration is closed.',
        });
      }

      const now = new Date().toISOString();
      const { data: created, error: insertErr } = await supabase
        .from('admins')
        .insert([
          {
            full_name: cleanFullName,
            username: cleanUsername,
            email: cleanEmail,
            password,
            role: 'Administrator',
            is_active: true,
            last_login_at: now,
            created_at: now,
            updated_at: now,
          },
        ])
        .select()
        .single();

      if (insertErr) throw insertErr;

      return res.status(201).json({
        success: true,
        admin: mapAdminResponse(created),
        token: `nb_admin_${Date.now()}`,
      });
    }

    // Local JSON DB fallback
    const db = getLocalDb();
    if (Array.isArray(db.admins) && db.admins.length > 0) {
      return res.status(403).json({
        error: 'An admin account already exists. Public admin registration is closed.',
      });
    }

    const newAdmin = {
      id: `admin-${Date.now()}`,
      fullName: cleanFullName,
      username: cleanUsername,
      email: cleanEmail,
      password,
      role: 'Administrator',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.admins = [newAdmin];
    saveLocalDb(db);

    return res.status(201).json({
      success: true,
      admin: mapAdminResponse(newAdmin),
      token: `nb_admin_${Date.now()}`,
    });
  } catch (err) {
    console.error('Admin register error:', err);
    res.status(500).json({ error: err.message || 'Could not create admin account.' });
  }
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
        if (isMissingAdminsTableError(error)) {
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
    const list = Array.isArray(db.admins) ? db.admins : [];
    const lower = cleanUser.toLowerCase();
    const matched = list.find(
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

/** Fetch admin profile details (without returning the password). */
export async function getAdminProfile(req, res) {
  try {
    const id = (req.query?.id || '').trim();
    const username = (req.query?.username || '').trim();
    const email = (req.query?.email || '').trim().toLowerCase();

    if (isSupabaseConfigured() && supabase) {
      let admin = await findSupabaseAdmin({ id, username, email });

      if (!admin && !id && !username && !email) {
        const { data, error } = await supabase
          .from('admins')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (error) {
          if (isMissingAdminsTableError(error)) {
            return res.status(503).json({
              error: 'Admin table is not set up in Supabase yet.',
            });
          }
          throw error;
        }
        admin = data;
      }

      if (!admin) {
        return res.status(404).json({ error: 'Admin profile not found.' });
      }

      return res.json({ admin: mapAdminResponse(admin) });
    }

    const db = getLocalDb();
    const list = Array.isArray(db.admins) ? db.admins : [];
    const matched =
      list.find(
        (a) =>
          (id && a.id === id) ||
          (username && a.username?.toLowerCase() === username.toLowerCase()) ||
          (email && a.email?.toLowerCase() === email)
      ) || (!id && !username && !email ? list[0] : null);

    if (!matched) {
      return res.status(404).json({ error: 'Admin profile not found.' });
    }

    return res.json({ admin: mapAdminResponse(matched) });
  } catch (err) {
    console.error('Get admin profile error:', err);
    res.status(500).json({ error: 'Could not load admin profile.' });
  }
}

/** Update admin full name, username, and email. */
export async function updateAdminProfile(req, res) {
  try {
    const id = (req.body?.id || '').trim();
    const currentUsername = (req.body?.currentUsername || '').trim();
    const cleanFullName = (req.body?.fullName || '').trim();
    const cleanUsername = (req.body?.username || '').trim();
    const cleanEmail = (req.body?.email || '').trim().toLowerCase();

    if (!cleanFullName || !cleanUsername || !cleanEmail) {
      return res.status(400).json({
        error: 'Full name, username, and email address are required.',
      });
    }

    if (cleanUsername.length < 3) {
      return res.status(400).json({
        error: 'Username must be at least 3 characters long.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    if (isSupabaseConfigured() && supabase) {
      const target = await findSupabaseAdmin({
        id,
        username: currentUsername || cleanUsername,
      });

      if (!target) {
        return res.status(404).json({ error: 'Admin account not found.' });
      }

      const { data: usernameConflict, error: userErr } = await supabase
        .from('admins')
        .select('id')
        .ilike('username', cleanUsername)
        .neq('id', target.id)
        .maybeSingle();
      if (userErr) throw userErr;
      if (usernameConflict) {
        return res.status(409).json({ error: 'That username is already in use by another admin.' });
      }

      const { data: emailConflict, error: emailErr } = await supabase
        .from('admins')
        .select('id')
        .ilike('email', cleanEmail)
        .neq('id', target.id)
        .maybeSingle();
      if (emailErr) throw emailErr;
      if (emailConflict) {
        return res.status(409).json({ error: 'That email address is already in use by another admin.' });
      }

      const { data: updated, error: updateErr } = await supabase
        .from('admins')
        .update({
          full_name: cleanFullName,
          username: cleanUsername,
          email: cleanEmail,
          updated_at: new Date().toISOString(),
        })
        .eq('id', target.id)
        .select()
        .single();

      if (updateErr) throw updateErr;

      return res.json({
        success: true,
        admin: mapAdminResponse(updated),
      });
    }

    const db = getLocalDb();
    const list = Array.isArray(db.admins) ? db.admins : [];
    const idx = list.findIndex(
      (a) =>
        (id && a.id === id) ||
        (currentUsername && a.username?.toLowerCase() === currentUsername.toLowerCase())
    );

    if (idx === -1) {
      return res.status(404).json({ error: 'Admin account not found.' });
    }

    const targetId = list[idx].id;
    const conflict = list.find(
      (a) =>
        a.id !== targetId &&
        (a.username?.toLowerCase() === cleanUsername.toLowerCase() ||
          a.email?.toLowerCase() === cleanEmail)
    );
    if (conflict) {
      return res.status(409).json({ error: 'Username or email is already used by another admin.' });
    }

    list[idx] = {
      ...list[idx],
      fullName: cleanFullName,
      username: cleanUsername,
      email: cleanEmail,
      updatedAt: new Date().toISOString(),
    };
    db.admins = list;
    saveLocalDb(db);

    return res.json({
      success: true,
      admin: mapAdminResponse(list[idx]),
    });
  } catch (err) {
    console.error('Update admin profile error:', err);
    res.status(500).json({ error: err.message || 'Could not update admin profile.' });
  }
}

/** Change admin password after verifying current password and enforcing strong password rules. */
export async function changeAdminPassword(req, res) {
  try {
    const id = (req.body?.id || '').trim();
    const username = (req.body?.username || '').trim();
    const currentPassword = req.body?.currentPassword || '';
    const newPassword = req.body?.newPassword || '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Current password and new password are required.',
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        error: 'New password must be different from your current password.',
      });
    }

    const passwordError = getPasswordValidationError(newPassword);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }

    if (isSupabaseConfigured() && supabase) {
      const target = await findSupabaseAdmin({ id, username });
      if (!target) {
        return res.status(404).json({ error: 'Admin account not found.' });
      }

      if (target.password !== currentPassword) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }

      const { data: updated, error: updateErr } = await supabase
        .from('admins')
        .update({
          password: newPassword,
          updated_at: new Date().toISOString(),
        })
        .eq('id', target.id)
        .select()
        .single();

      if (updateErr) throw updateErr;

      return res.json({
        success: true,
        message: 'Admin password updated successfully.',
        admin: mapAdminResponse(updated),
      });
    }

    const db = getLocalDb();
    const list = Array.isArray(db.admins) ? db.admins : [];
    const idx = list.findIndex(
      (a) =>
        (id && a.id === id) ||
        (username && a.username?.toLowerCase() === username.toLowerCase())
    );

    if (idx === -1) {
      return res.status(404).json({ error: 'Admin account not found.' });
    }

    if (list[idx].password !== currentPassword) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    list[idx] = {
      ...list[idx],
      password: newPassword,
      updatedAt: new Date().toISOString(),
    };
    db.admins = list;
    saveLocalDb(db);

    return res.json({
      success: true,
      message: 'Admin password updated successfully.',
      admin: mapAdminResponse(list[idx]),
    });
  } catch (err) {
    console.error('Change admin password error:', err);
    res.status(500).json({ error: err.message || 'Could not update password.' });
  }
}
