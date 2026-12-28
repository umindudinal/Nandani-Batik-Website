import { supabase, isSupabaseConfigured, getLocalDb, saveLocalDb } from '../config/db.js';
import { mapDbOrderToJs, mapJsOrderToDb } from '../utils/mappers.js';
import {
  getColomboDateKey,
  getNextSequenceFromRefs,
  formatSequentialReference,
} from '../utils/referenceGenerator.js';

// 1. List Orders
export async function getOrders(req, res) {
  try {
    const { status, phone, email } = req.query;

    if (isSupabaseConfigured() && supabase) {
      let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (status && status !== 'all') {
        query = query.eq('status', status);
      }

      let clean = phone && phone.trim() ? phone.replace(/[\s-+]/g, '') : '';

      // If phone is missing or a temporary Google identifier (starts with 'g'), try finding customer's actual phone by email
      if ((!clean || clean.startsWith('g')) && email && email.trim()) {
        const { data: cust } = await supabase
          .from('customers')
          .select('phone')
          .ilike('email', email.trim())
          .maybeSingle();
        if (cust && cust.phone && !cust.phone.startsWith('g')) {
          clean = cust.phone.replace(/[\s-+]/g, '');
        }
      }

      if (clean && !clean.startsWith('g')) {
        query = query.or(`phone.ilike.%${clean}%,whatsapp.ilike.%${clean}%`);
        const { data, error } = await query;
        if (error) throw error;
        return res.json((data || []).map(mapDbOrderToJs));
      }

      // If customer has only a temp ID and no orders, return empty array safely
      if (phone || email) {
        return res.json([]);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.json((data || []).map(mapDbOrderToJs));
    }

    const db = getLocalDb();
    let orders = db.orders || [];
    if (status && status !== 'all') {
      orders = orders.filter((o) => o.status === status);
    }

    let clean = phone && phone.trim() ? phone.replace(/[\s-+]/g, '') : '';
    if ((!clean || clean.startsWith('g')) && email && email.trim()) {
      const customers = db.customers || [];
      const cust = customers.find((c) => c.email && c.email.toLowerCase() === email.trim().toLowerCase());
      if (cust && cust.phone && !cust.phone.startsWith('g')) {
        clean = cust.phone.replace(/[\s-+]/g, '');
      }
    }

    if (clean && !clean.startsWith('g')) {
      orders = orders.filter((o) => {
        const oPhone = (o.phone || '').replace(/[\s-+]/g, '');
        const oWa = (o.whatsapp || '').replace(/[\s-+]/g, '');
        return oPhone.includes(clean) || oWa.includes(clean) || clean.includes(oPhone);
      });
      return res.json(orders);
    }

    if (phone || email) {
      return res.json([]);
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 2. Create Order (Website Checkout) + auto customer sync
export async function createOrder(req, res) {
  try {
    const body = req.body;
    const explicitRef = body.orderReference ? String(body.orderReference).trim() : '';
    const dateKey = getColomboDateKey();
    const prefix = `ORD-${dateKey}-`;

    const baseOrder = {
      ...body,
      status: body.status || 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured() && supabase) {
      let data = null;

      for (let attempt = 0; attempt < 5; attempt++) {
        let nextRef = explicitRef;
        if (!nextRef) {
          const { data: existingRefs, error: refErr } = await supabase
            .from('orders')
            .select('order_reference')
            .like('order_reference', `${prefix}%`);
          if (refErr) throw refErr;

          const nextSeq = getNextSequenceFromRefs(
            (existingRefs || []).map((r) => r.order_reference),
            prefix
          );
          nextRef = formatSequentialReference(prefix, nextSeq);
        }

        const dbPayload = mapJsOrderToDb({ ...baseOrder, orderReference: nextRef });
        let insertRes = await supabase.from('orders').insert([dbPayload]).select().single();

        // Graceful fallback if Supabase orders table has not run the bank_slip_url migration yet
        if (
          insertRes.error &&
          (insertRes.error.code === '42703' ||
            String(insertRes.error.message || '').includes('bank_slip_url') ||
            String(insertRes.error.message || '').includes('schema cache'))
        ) {
          const fallbackPayload = { ...dbPayload };
          if (fallbackPayload.bank_slip_url) {
            fallbackPayload.notes = [
              fallbackPayload.notes,
              `[Bank Slip: ${fallbackPayload.bank_slip_url}]`,
            ]
              .filter(Boolean)
              .join(' | ');
          }
          delete fallbackPayload.bank_slip_url;
          insertRes = await supabase.from('orders').insert([fallbackPayload]).select().single();
        }

        if (!insertRes.error) {
          data = insertRes.data;
          break;
        }

        // Retry with refreshed sequence if two concurrent orders generated the same reference
        if (insertRes.error.code === '23505' && !explicitRef && attempt < 4) {
          continue;
        }
        throw insertRes.error;
      }

      // Automatically sync customer in Supabase customers table
      try {
        const custPhone = (body.phone || '').trim();
        if (custPhone) {
          const { data: existingCust } = await supabase
            .from('customers')
            .select('*')
            .eq('phone', custPhone)
            .maybeSingle();

          if (existingCust) {
            await supabase
              .from('customers')
              .update({
                full_name: body.customerName || existingCust.full_name,
                whatsapp: body.whatsapp || existingCust.whatsapp,
                email: body.email || existingCust.email,
                address: body.address || existingCust.address,
                district: body.district || existingCust.district,
                city: body.city || existingCust.city,
                notes: body.notes || existingCust.notes,
                orders_count: (Number(existingCust.orders_count) || 0) + 1,
                total_spent: (Number(existingCust.total_spent) || 0) + Number(body.grandTotal || 0),
                updated_at: new Date().toISOString(),
              })
              .eq('id', existingCust.id);
          } else {
            await supabase.from('customers').insert([
              {
                full_name: body.customerName,
                phone: custPhone,
                whatsapp: body.whatsapp || custPhone,
                email: body.email || null,
                address: body.address,
                district: body.district || 'Colombo',
                city: body.city || null,
                notes: body.notes || null,
                orders_count: 1,
                total_spent: Number(body.grandTotal || 0),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              },
            ]);
          }
        }
      } catch (custErr) {
        console.warn('Customer auto-link to Supabase warning:', custErr.message);
      }

      return res.status(201).json(mapDbOrderToJs(data));
    }

    const db = getLocalDb();
    const localSeq = getNextSequenceFromRefs(
      (db.orders || []).map((o) => o.orderReference),
      prefix
    );
    const newOrder = {
      ...baseOrder,
      orderReference: explicitRef || formatSequentialReference(prefix, localSeq),
      id: `ord-${Date.now()}`,
    };
    db.orders.unshift(newOrder);

    // Automatically sync customer in local DB
    try {
      const custPhone = (body.phone || '').trim();
      if (custPhone) {
        if (!db.customers) db.customers = [];
        const existingCust = db.customers.find((c) => c.phone === custPhone);
        if (existingCust) {
          existingCust.fullName = body.customerName || existingCust.fullName;
          existingCust.whatsapp = body.whatsapp || existingCust.whatsapp;
          if (body.email) existingCust.email = body.email;
          existingCust.address = body.address || existingCust.address;
          existingCust.district = body.district || existingCust.district;
          existingCust.city = body.city || existingCust.city;
          existingCust.ordersCount = (Number(existingCust.ordersCount) || 0) + 1;
          existingCust.totalSpent = (Number(existingCust.totalSpent) || 0) + Number(body.grandTotal || 0);
          existingCust.updatedAt = new Date().toISOString();
        } else {
          db.customers.unshift({
            id: `cust-${Date.now()}`,
            fullName: body.customerName,
            phone: custPhone,
            whatsapp: body.whatsapp || custPhone,
            email: body.email || '',
            address: body.address,
            district: body.district || 'Colombo',
            city: body.city || '',
            notes: body.notes || '',
            ordersCount: 1,
            totalSpent: Number(body.grandTotal || 0),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
    } catch (custErr) {
      console.warn('Customer auto-link to local DB warning:', custErr.message);
    }

    saveLocalDb(db);
    res.status(201).json(newOrder);
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: err.message });
  }
}

// 3. Update Order Status
export async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    if (isSupabaseConfigured() && supabase) {
      const updates = { updated_at: new Date().toISOString() };
      if (status) updates.status = status;
      if (paymentStatus) updates.payment_status = paymentStatus;

      const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.json(mapDbOrderToJs(data));
    }

    const db = getLocalDb();
    const order = db.orders.find((o) => o.id === id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    order.updatedAt = new Date().toISOString();
    saveLocalDb(db);
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 4. Delete Order
export async function deleteOrder(req, res) {
  try {
    const { id } = req.params;

    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      return res.json({ success: true, message: `Order ${id} deleted` });
    }

    const db = getLocalDb();
    db.orders = db.orders.filter((o) => o.id !== id);
    saveLocalDb(db);
    res.json({ success: true, message: `Order ${id} deleted` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function normalizePhoneTail(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('94') && digits.length >= 11) return digits.slice(-9);
  if (digits.startsWith('0') && digits.length >= 10) return digits.slice(1);
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

function mapTrackedOrder(order) {
  return {
    orderReference: order.orderReference,
    customerName: order.customerName,
    district: order.district,
    city: order.city,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    bankSlipUrl: order.bankSlipUrl || null,
    items: Array.isArray(order.items) ? order.items : [],
    subtotal: Number(order.subtotal || 0),
    shippingFee: Number(order.shippingFee || 0),
    grandTotal: Number(order.grandTotal || 0),
    status: order.status || 'pending',
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

// 5. Public Guest Order Tracking (requires both Order Reference AND matching Phone Number)
export async function trackOrder(req, res) {
  try {
    const rawRef = String(req.query?.ref || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '');
    const rawPhone = String(req.query?.phone || '').trim();

    if (!rawRef || !rawPhone) {
      return res.status(400).json({
        error: 'Both Order Reference and Contact Phone Number are required.',
      });
    }

    // Support new ORD- references, legacy NB- references, and prefix-less lookups
    const candidateRefs = Array.from(
      new Set(
        rawRef.startsWith('ORD-') || rawRef.startsWith('NB-')
          ? [rawRef]
          : [rawRef, `ORD-${rawRef}`, `NB-${rawRef}`]
      )
    );
    const phoneTail = normalizePhoneTail(rawPhone);

    if (phoneTail.length < 7) {
      return res.status(400).json({
        error: 'Please enter a valid contact phone number.',
      });
    }

    if (isSupabaseConfigured() && supabase) {
      const orFilter = candidateRefs.map((ref) => `order_reference.ilike.${ref}`).join(',');
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .or(orFilter)
        .limit(5);

      if (error) throw error;

      const matched = (data || [])
        .map(mapDbOrderToJs)
        .find((ord) => {
          const ordPhone = normalizePhoneTail(ord.phone);
          const ordWa = normalizePhoneTail(ord.whatsapp);
          return ordPhone === phoneTail || ordWa === phoneTail;
        });

      if (!matched) {
        return res.status(404).json({
          error: 'No matching order found. Please check your Order Reference and Phone Number.',
        });
      }

      return res.json({ order: mapTrackedOrder(matched) });
    }

    const db = getLocalDb();
    const matched = (db.orders || []).find((ord) => {
      const ordRef = String(ord.orderReference || '').trim().toUpperCase();
      const refMatch = candidateRefs.includes(ordRef);
      if (!refMatch) return false;
      const ordPhone = normalizePhoneTail(ord.phone);
      const ordWa = normalizePhoneTail(ord.whatsapp);
      return ordPhone === phoneTail || ordWa === phoneTail;
    });

    if (!matched) {
      return res.status(404).json({
        error: 'No matching order found. Please check your Order Reference and Phone Number.',
      });
    }

    return res.json({ order: mapTrackedOrder(matched) });
  } catch (err) {
    console.error('Order track error:', err);
    res.status(500).json({ error: 'Unable to look up order right now. Please try again.' });
  }
}
