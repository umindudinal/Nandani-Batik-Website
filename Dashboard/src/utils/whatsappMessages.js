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

function resolveSareeShareUrl(sareeId) {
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

/**
 * Format a clean, structured WhatsApp message from the Admin Dashboard to a customer regarding their order,
 * including order reference, status, delivery address, itemized sarees (with OpenGraph image preview URL), and total.
 */
export function buildCustomerOrderWhatsAppMessage(order) {
  const name = order?.customerName || 'Valued Customer';
  const statusLabel = String(order?.status || 'pending').toUpperCase();
  const paymentLabel =
    PAYMENT_LABELS[order?.paymentMethod] || order?.paymentMethod || 'Cash on Delivery (COD)';

  const lines = [
    'NANDANI BATIK — ORDER UPDATE',
    '',
    `Hello ${name}, thank you for ordering from Nandani Batik!`,
    '',
  ];

  if (order?.orderReference) lines.push(`*Order Ref:* ${order.orderReference}`);
  lines.push(`*Status:* ${statusLabel}`);
  lines.push(`*Payment:* ${paymentLabel}`);

  const locationParts = [order?.address, order?.city, order?.district].filter(Boolean);
  if (locationParts.length > 0) {
    lines.push(`*Delivery:* ${locationParts.join(', ')}`);
  }

  const items = Array.isArray(order?.items) ? order.items : [];
  if (items.length > 0) {
    lines.push('', '*Ordered Sarees:*');
    items.forEach((item, index) => {
      const qty = Number(item.quantity || 1);
      const price = Number(item.price || 0);
      const codePart = item.id ? ` (${String(item.id).toUpperCase()})` : '';
      lines.push(`${index + 1}. *${item.name}*${codePart}`);
      lines.push(`   Qty: ${qty} × Rs. ${price.toLocaleString()}`);

      const shareUrl = resolveSareeShareUrl(item.id);
      if (shareUrl) {
        lines.push(`   View: ${shareUrl}`);
      }
    });
  }

  lines.push('');
  if (order?.grandTotal !== undefined && order?.grandTotal !== null) {
    lines.push(`*Grand Total:* Rs. ${Number(order.grandTotal).toLocaleString()}`);
  }

  if (order?.orderReference) {
    lines.push(
      '',
      `Track your order anytime: ${PUBLIC_SITE_ORIGIN}/track-order?ref=${encodeURIComponent(order.orderReference)}`
    );
  }

  lines.push('', 'Please let us know if you need any assistance!');

  return lines.join('\n');
}

/** Format a polite greeting WhatsApp message from Customer Directory to a customer. */
export function buildCustomerGreetingWhatsAppMessage(customer) {
  const name = customer?.fullName || 'Valued Customer';
  return [
    `Hello ${name}, thank you for connecting with Nandani Batik!`,
    '',
    `Explore our latest handcrafted batik sarees: ${PUBLIC_SITE_ORIGIN}/shop`,
    '',
    'Let us know if we can assist you with any saree selection or order.',
  ].join('\n');
}
