/**
 * Monkey-patch globalThis.BigInt so that values like "200.0" or 200.0
 * (which the Arkade ASP sometimes returns) are truncated to integers
 * before the native BigInt constructor runs.
 *
 * This MUST be imported before any @arkade-os/sdk or @arkade-token/sdk usage.
 */

const _OriginalBigInt = globalThis.BigInt;

function PatchedBigInt(value: any): bigint {
  if (typeof value === 'number' && !Number.isInteger(value)) {
    return _OriginalBigInt(Math.trunc(value));
  }
  if (typeof value === 'string') {
    // Strip trailing ".0" style decimals: "200.0" → "200", "1500.00" → "1500"
    const trimmed = value.trim();
    if (/^-?\d+\.\d+$/.test(trimmed)) {
      return _OriginalBigInt(Math.trunc(Number(trimmed)));
    }
  }
  return _OriginalBigInt(value);
}

// Preserve BigInt identity checks & prototype
PatchedBigInt.asIntN = _OriginalBigInt.asIntN;
PatchedBigInt.asUintN = _OriginalBigInt.asUintN;
PatchedBigInt.prototype = _OriginalBigInt.prototype;

(globalThis as any).BigInt = PatchedBigInt;

export {};
