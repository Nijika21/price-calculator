import type { HitungFeeBreakdown, HitungFeeInput } from '../calculators/types';

export interface SavedCalculation {
  id: string;
  calculatorId: 'hitung-fee';
  label: string;
  savedAt: string;
  input: HitungFeeInput;
  breakdown: HitungFeeBreakdown;
}

interface StorageEnvelope {
  version: 1;
  items: SavedCalculation[];
}

const STORAGE_KEY = 'gw_calc_saved_v1';

function createId(): string {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `calc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function readEnvelope(): StorageEnvelope {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, items: [] };
    const parsed = JSON.parse(raw) as Partial<StorageEnvelope>;
    if (Array.isArray(parsed.items)) return { version: 1, items: parsed.items };
  } catch {}
  return { version: 1, items: [] };
}

function writeEnvelope(items: SavedCalculation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, items } satisfies StorageEnvelope));
  } catch {}
}

export function listSavedCalculations(): SavedCalculation[] {
  return readEnvelope().items;
}

export function saveCalculationRecord(
  label: string,
  input: HitungFeeInput,
  breakdown: HitungFeeBreakdown,
): SavedCalculation[] {
  const record: SavedCalculation = {
    id: createId(),
    calculatorId: 'hitung-fee',
    label: label.trim() || `Estimasi ${new Date().toLocaleDateString('id-ID')}`,
    savedAt: new Date().toISOString(),
    input: structuredClone(input),
    breakdown: structuredClone(breakdown),
  };
  const next = [record, ...readEnvelope().items];
  writeEnvelope(next);
  return next;
}

export function duplicateCalculationRecord(id: string): SavedCalculation[] {
  const current = readEnvelope().items;
  const target = current.find((item) => item.id === id);
  if (!target) return current;
  const copy: SavedCalculation = {
    ...structuredClone(target),
    id: createId(),
    label: `${target.label} (Salinan)`,
    savedAt: new Date().toISOString(),
  };
  const next = [copy, ...current];
  writeEnvelope(next);
  return next;
}

export function deleteCalculationRecord(id: string): SavedCalculation[] {
  const next = readEnvelope().items.filter((item) => item.id !== id);
  writeEnvelope(next);
  return next;
}

export function exportSavedJson(): string {
  return JSON.stringify(readEnvelope(), null, 2);
}

// Validates and merges imported backup records without overwriting existing IDs.
export function importSavedJson(rawJson: string): { items: SavedCalculation[]; addedCount: number } {
  const parsed = JSON.parse(rawJson) as Partial<StorageEnvelope>;
  if (!parsed || !Array.isArray(parsed.items)) {
    throw new Error('Format file JSON tidak valid.');
  }

  const validIncoming = parsed.items.filter(
    (item): item is SavedCalculation =>
      Boolean(item && typeof item.id === 'string' && typeof item.label === 'string' && item.input && item.breakdown),
  );
  if (validIncoming.length === 0) {
    throw new Error('Tidak ada data kalkulasi yang valid di dalam file.');
  }

  const existing = readEnvelope().items;
  const existingIds = new Set(existing.map((i) => i.id));
  const uniqueIncoming = validIncoming.map((item) =>
    existingIds.has(item.id) ? { ...item, id: createId() } : item,
  );

  const merged = [...uniqueIncoming, ...existing];
  writeEnvelope(merged);
  return { items: merged, addedCount: uniqueIncoming.length };
}
