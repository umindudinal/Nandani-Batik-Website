const PUBLIC_SITE_ORIGIN = (
  import.meta.env.VITE_PUBLIC_SITE_URL || 'https://nandanibatik.vercel.app'
).replace(/\/+$/, '');

const PUBLIC_BACKEND_ORIGIN = (() => {
  const rawApi = import.meta.env.VITE_API_URL || '';
  if (rawApi && !/localhost|127\.0\.0\.1/i.test(rawApi)) {
    try {
      return new URL(rawApi).origin;
    } catch {
      // fallback below
    }
  }
  return 'https://nandanibatikbackend.vercel.app';
})();

const PAYMENT_LABELS = {
  cod: 'Cash on Delivery (COD)',
  bank: 'Direct Bank Transfer',
};

/** Resolve a saree image path into a public HTTPS URL (ignoring localhost-only disk uploads). */
export function resolvePublicImageUrl(imgPath) {
  if (!imgPath || typeof imgPath !== 'string') return '';
  const trimmed = imgPath.trim();
  if (!trimmed || trimmed.startsWith('data:')) return '';

  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const parsed = new URL(trimmed);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        if (parsed.pathname.startsWith('/uploads/')) {
          return '';
        }
        return `${PUBLIC_SITE_ORIGIN}${parsed.pathname}${parsed.search}`;
      }
      return parsed.href;
    }

    if (trimmed.startsWith('/uploads/')) {
      return '';
    }
    return new URL(trimmed, PUBLIC_SITE_ORIGIN).href;
  } catch {
    return trimmed.replace(/\s+/g, '%20');
  }
}

/** Resolve the OpenGraph preview URL (which renders the saree image card in WhatsApp and redirects to the product page). */
export function resolveSareeShareUrl(sareeId) {
  if (!sareeId) return '';
  try {
    return new URL(
      `/api/sarees/${encodeURIComponent(sareeId)}/share`,
      PUBLIC_BACKEND_ORIGIN
    ).href;
  } catch {
    return '';
  }
}

/** Resolve the live product page URL on Vercel for a saree. */
export function resolveSareePageUrl(sareeId) {
  if (!sareeId) return '';
  try {
    return new URL(`/saree/${encodeURIComponent(sareeId)}`, PUBLIC_SITE_ORIGIN).href;
  } catch {
    return '';
  }
}

/**
 * Format a clean, structured WhatsApp message for an order (confirmation, profile inquiry, or order tracking),
 * including saree codes, quantities, pricing, delivery details, and saree image links.
 */
export function buildOrderWhatsAppMessage({
  orderReference,
  customerName,
  phone,
  address,
  district,
  city,
  paymentMethod,
  status,
  bankSlipUrl,
  items = [],
  subtotal,
  shippingFee,
  grandTotal,
  notes,
  mode = 'inquiry', // 'confirmation' | 'inquiry'
}) {
  const heading =
    mode === 'confirmation'
      ? 'NANDANI BATIK — ORDER DISPATCH CONFIRMATION'
      : 'NANDANI BATIK — ORDER STATUS INQUIRY';

  const lines = [heading, ''];

  if (orderReference) lines.push(`*Order Ref:* ${orderReference}`);
  if (status) lines.push(`*Status:* ${String(status).toUpperCase()}`);
  if (customerName) lines.push(`*Customer:* ${customerName}`);
  if (phone) lines.push(`*Phone:* ${phone}`);

  const locationParts = [address, city, district].filter(Boolean);
  if (locationParts.length > 0) {
    lines.push(`*Delivery:* ${locationParts.join(', ')}`);
  }

  if (paymentMethod) {
    lines.push(`*Payment:* ${PAYMENT_LABELS[paymentMethod] || paymentMethod}`);
  }

  const publicSlipUrl = resolvePublicImageUrl(bankSlipUrl);
  if (publicSlipUrl) {
    lines.push(`*Bank Slip:* ${publicSlipUrl}`);
  }

  if (Array.isArray(items) && items.length > 0) {
    lines.push('', '*Ordered Sarees:*');
    items.forEach((item, index) => {
      const qty = Number(item.quantity || 1);
      const price = Number(item.price || 0);
      const codePart = item.id ? ` (${String(item.id).toUpperCase()})` : '';
      lines.push(`${index + 1}. *${item.name}*${codePart}`);
      lines.push(`   Qty: ${qty} × Rs. ${price.toLocaleString()}`);

      const shareUrl = resolveSareeShareUrl(item.id);
      const photoUrl = resolvePublicImageUrl(item.image);
      if (shareUrl) {
        lines.push(`   View: ${shareUrl}`);
      }
      if (photoUrl) {
        lines.push(`   Image: ${photoUrl}`);
      }
    });
  }

  lines.push('');
  if (subtotal !== undefined && subtotal !== null) {
    lines.push(`*Subtotal:* Rs. ${Number(subtotal).toLocaleString()}`);
  }
  if (shippingFee !== undefined && shippingFee !== null) {
    lines.push(
      Number(shippingFee) === 0
        ? '*Delivery Fee:* FREE'
        : `*Delivery Fee:* Rs. ${Number(shippingFee).toLocaleString()}`
    );
  }
  if (grandTotal !== undefined && grandTotal !== null) {
    lines.push(`*Grand Total:* Rs. ${Number(grandTotal).toLocaleString()}`);
  }
  if (notes) {
    lines.push(`*Notes:* ${notes}`);
  }

  lines.push(
    '',
    mode === 'confirmation'
      ? 'Please confirm my order dispatch. Thank you!'
      : 'Please share an update on this order. Thank you!'
  );

  return lines.join('\n');
}

/** Format a structured WhatsApp inquiry for an individual saree, including its photo and link. */
export function buildSareeWhatsAppMessage({ saree, displayFabric, quantity = 1 }) {
  const lines = [
    'NANDANI BATIK — SAREE INQUIRY',
    '',
    `*Saree:* ${saree.name}`,
    `*Code:* ${String(saree.id || '').toUpperCase()}`,
    `*Fabric:* ${displayFabric || saree.fabric || saree.fabricType || 'Cotton Voile'}`,
    `*Price:* Rs. ${Number(saree.price || 0).toLocaleString()}`,
    `*Quantity:* ${quantity}`,
  ];

  const shareUrl = resolveSareeShareUrl(saree.id);
  const photoUrl = resolvePublicImageUrl(saree.image);
  const pageUrl = resolveSareePageUrl(saree.id);
  if (shareUrl) {
    lines.push(`*Preview:* ${shareUrl}`);
  } else if (pageUrl) {
    lines.push(`*Link:* ${pageUrl}`);
  }
  if (photoUrl) {
    lines.push(`*Image:* ${photoUrl}`);
  }

  lines.push('', 'Please let me know if this saree is available for islandwide delivery. Thank you!');

  return lines.join('\n');
}
