/**
 * Sequential date-based code helpers:
 * - Orders: `ORD-YYYYMMDD-001`
 * - Sarees (SKU): `NBS-YYYYMMDD-001`
 */
export function getColomboDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value || String(date.getFullYear());
  const month =
    parts.find((p) => p.type === 'month')?.value || String(date.getMonth() + 1).padStart(2, '0');
  const day =
    parts.find((p) => p.type === 'day')?.value || String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

export function getNextSequenceFromRefs(refs, prefix) {
  let maxSeq = 0;
  for (const ref of refs) {
    if (typeof ref !== 'string' || !ref.startsWith(prefix)) continue;
    const tail = ref.slice(prefix.length);
    if (/^\d+$/.test(tail)) {
      const num = parseInt(tail, 10);
      if (num > maxSeq) maxSeq = num;
    }
  }
  return maxSeq + 1;
}

export function formatSequentialReference(prefix, seq) {
  return `${prefix}${String(seq).padStart(3, '0')}`;
}
