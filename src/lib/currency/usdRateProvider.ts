export type RateSource = 'live' | 'cache' | 'manual' | 'fallback';

export interface UsdRateState {
  rate: number;
  source: RateSource;
  updatedAt: string | null;
}

export const DEFAULT_FALLBACK_USD_RATE = 16_500;
const CACHE_KEY = 'gw_calc_usd_idr_v1';
const RATE_ENDPOINTS = [
  'https://api.frankfurter.dev/v1/latest?base=USD&symbols=IDR',
  'https://open.er-api.com/v6/latest/USD',
] as const;

interface CachedRate {
  rate: number;
  updatedAt: string;
  isManual?: boolean;
}

function writeRateCache(payload: CachedRate): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {}
}

export function loadStoredUsdRate(): UsdRateState {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { rate: DEFAULT_FALLBACK_USD_RATE, source: 'fallback', updatedAt: null };
    const parsed = JSON.parse(raw) as CachedRate;
    if (typeof parsed.rate === 'number' && Number.isFinite(parsed.rate) && parsed.rate > 1_000) {
      return {
        rate: parsed.rate,
        source: parsed.isManual ? 'manual' : 'cache',
        updatedAt: parsed.updatedAt ?? null,
      };
    }
  } catch {}
  return { rate: DEFAULT_FALLBACK_USD_RATE, source: 'fallback', updatedAt: null };
}

export function saveManualUsdRate(rate: number): UsdRateState {
  const safeRate = Math.max(1_000, Math.round(rate));
  const updatedAt = new Date().toISOString();
  writeRateCache({ rate: safeRate, updatedAt, isManual: true });
  return { rate: safeRate, source: 'manual', updatedAt };
}

async function fetchIdrRate(url: string, signal?: AbortSignal): Promise<number> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { rates?: { IDR?: number } };
  const idr = data?.rates?.IDR;
  if (typeof idr !== 'number' || !Number.isFinite(idr) || idr <= 1_000) {
    throw new Error('Invalid IDR rate');
  }
  return idr;
}

// Fetches live USD->IDR rate with automatic fallback between public CORS-enabled endpoints.
export async function fetchLiveUsdRate(signal?: AbortSignal): Promise<UsdRateState> {
  let rate: number | null = null;
  for (const endpoint of RATE_ENDPOINTS) {
    try {
      rate = await fetchIdrRate(endpoint, signal);
      break;
    } catch {}
  }
  if (rate === null) throw new Error('All USD rate providers failed');

  const updatedAt = new Date().toISOString();
  writeRateCache({ rate, updatedAt, isManual: false });
  return { rate, source: 'live', updatedAt };
}
