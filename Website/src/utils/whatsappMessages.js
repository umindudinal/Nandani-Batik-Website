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
  card: 'Online Card Payment',
};

/** Resolve a saree image path into a public HTTPS URL (replacing localhost/relative paths with Vercel URLs). */
export function resolvePublicImageUrl(imgPath) {
  if (!imgPath || typeof imgPath !== 'string') return '';
  const trimmed = imgPath.trim();
  if (!trimmed || trimmed.startsWith('data:')) return '';

  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const parsed = new URL(trimmed);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        const targetOrigin =
          parsed.port === '5000' || parsed.pathname.startsWith('/uploads/')
            ? PUBLIC_BACKEND_ORIGIN
            : PUBLIC_SITE_ORIGIN;
        return `${targetOrigin}${parsed.pathname}${parsed.search}`;
      }
      return parsed.href;
    }

    const baseOrigin = trimmed.startsWith('/uploads/')
      ? PUBLIC_BACKEND_ORIGIN
      : PUBLIC_SITE_ORIGIN;
    return new URL(trimmed, baseOrigin).href;
  } catch {
    return trimmed.replace(/\s+/g, '%20');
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

  if (Array.isArray(items) && items.length > 0) {
    lines.push('', '*Ordered Sarees:*');
    items.forEach((item, index) => {
      const qty = Number(item.quantity || 1);
      const price = Number(item.price || 0);
      const codePart = item.id ? ` (${String(item.id).toUpperCase()})` : '';
      lines.push(`${index + 1}. *${item.name}*${codePart}`);
      lines.push(`   Qty: ${qty} × Rs. ${price.toLocaleString()}`);

      const photoUrl = resolvePublicImageUrl(item.image);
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
    lines.push(`*Delivery Fee:* Rs. ${Number(shippingFee).toLocaleString()}`);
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

  const photoUrl = resolvePublicImageUrl(saree.image);
  if (photoUrl) {
    lines.push(`*Image:* ${photoUrl}`);
  }

  const pageUrl = resolveSareePageUrl(saree.id);
  if (pageUrl) {
    lines.push(`*Link:* ${pageUrl}`);
  }

  lines.push('', 'Please let me know if this saree is available for islandwide delivery. Thank you!');

  return lines.join('\n');
}
