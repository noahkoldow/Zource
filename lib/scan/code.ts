/** Strichcode-Eingaben: EAN/UPC/GTIN, QR mit GS1 Digital Link oder reiner Ziffernfolge. */

export function gtinChecksumValid(digits: string): boolean {
  if (!/^\d{8}$|^\d{12,14}$/.test(digits)) return false;
  const nums = digits.split("").map(Number);
  const check = nums.pop()!;
  let sum = 0;
  nums.reverse().forEach((n, i) => (sum += n * (i % 2 === 0 ? 3 : 1)));
  return (10 - (sum % 10)) % 10 === check;
}

/** Liefert eine gültige GTIN (12-stellige UPC werden auf 13 Stellen aufgefüllt) oder null. */
export function normalizeCode(raw: string): string | null {
  const s = raw.trim();
  let candidate: string | null = null;
  if (/^\d+$/.test(s)) candidate = s;
  else {
    // GS1 Digital Link: https://example.org/01/<GTIN>[/10/...]
    const m = s.match(/\/01\/(\d{8,14})(?:[/?#]|$)/);
    if (m) candidate = m[1];
  }
  if (!candidate || !gtinChecksumValid(candidate)) return null;
  return candidate.length === 12 ? "0" + candidate : candidate;
}
