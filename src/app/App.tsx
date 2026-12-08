import { useEffect, useMemo, useRef, useState } from 'react';
import { AddonsSection } from '../components/calculator/AddonsSection';
import { AuthPlatformSection } from '../components/calculator/AuthPlatformSection';
import { BasisHargaSection } from '../components/calculator/BasisHargaSection';
import { LingkupTeknisSection } from '../components/calculator/LingkupTeknisSection';
import { UrgensiInfraSection } from '../components/calculator/UrgensiInfraSection';
import { MobileBottomBar } from '../components/breakdown/MobileBottomBar';
import { PrintQuotation } from '../components/breakdown/PrintQuotation';
import { SummaryPanel } from '../components/breakdown/SummaryPanel';
import { SavedDrawer } from '../components/saved/SavedDrawer';
import { HelpModal } from '../components/ui/HelpModal';
import { McButton } from '../components/ui/McButton';
import { Toast } from '../components/ui/Toast';
import { WorldBackdrop } from '../components/ui/WorldBackdrop';
import { getInitialSfxEnabled, persistSfxEnabled } from '../lib/audio/javaClick';
import { DEFAULT_HITUNG_FEE_INPUT, hitungFeeCalculator } from '../lib/calculators/hitungFee';
import { DEFAULT_CALCULATOR_ID, type CalculatorId } from '../lib/calculators/registry';
import type { HitungFeeInput } from '../lib/calculators/types';
import {
  fetchLiveUsdRate,
  loadStoredUsdRate,
  saveManualUsdRate,
  type UsdRateState,
} from '../lib/currency/usdRateProvider';
import { copyTextToClipboard } from '../lib/format/clipboard';
import { formatWhatsAppSummary, type CopyMode } from '../lib/format/whatsapp';
import {
  deleteCalculationRecord,
  duplicateCalculationRecord,
  exportSavedJson,
  importSavedJson,
  listSavedCalculations,
  saveCalculationRecord,
  type SavedCalculation,
} from '../lib/storage/savedCalculations';
import type { WorldDimension } from '../lib/world/oreDistribution';
import { TopBar } from './TopBar';

const THEME_STORAGE_KEY = 'gw_calc_theme';
const DIMENSION_ORDER: readonly WorldDimension[] = ['overworld', 'nether', 'end'];

function loadInitialDimension(): WorldDimension {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'nether' || saved === 'end' || saved === 'overworld') return saved;
    if (saved === 'dark') return 'end';
  } catch {}
  return 'overworld';
}

export function App() {
  const [activeCalculatorId, setActiveCalculatorId] = useState<CalculatorId>(DEFAULT_CALCULATOR_ID);
  const [input, setInput] = useState<HitungFeeInput>(() => structuredClone(DEFAULT_HITUNG_FEE_INPUT));
  const [projectName, setProjectName] = useState('');
  const [copyMode, setCopyMode] = useState<CopyMode>('client');
  const [dimension, setDimension] = useState<WorldDimension>(() => loadInitialDimension());

  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => getInitialSfxEnabled());
  const [usdRateState, setUsdRateState] = useState<UsdRateState>(() => loadStoredUsdRate());
  const [isRefreshingRate, setIsRefreshingRate] = useState(false);

  const [savedItems, setSavedItems] = useState<SavedCalculation[]>(() => listSavedCalculations());
  const [savedOpen, setSavedOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [hideUi, setHideUi] = useState(false);
  const [cameraHudVisible, setCameraHudVisible] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const cameraTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dimension !== 'overworld');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dimension);
    } catch {}
  }, [dimension]);

  const clearCameraTimer = () => {
    if (cameraTimerRef.current !== null) {
      window.clearTimeout(cameraTimerRef.current);
      cameraTimerRef.current = null;
    }
  };

  const revealCameraHud = (autoHideMs = 2200) => {
    clearCameraTimer();
    setCameraHudVisible(true);
    if (autoHideMs > 0) {
      cameraTimerRef.current = window.setTimeout(() => {
        setCameraHudVisible(false);
        cameraTimerRef.current = null;
      }, autoHideMs);
    }
  };

  const enterHideUi = () => {
    setHideUi(true);
    revealCameraHud(2200);
  };

  const exitHideUi = () => {
    clearCameraTimer();
    setCameraHudVisible(false);
    setHideUi(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        if (hideUi) exitHideUi();
        else enterHideUi();
      } else if (e.key === 'Escape' && hideUi) {
        exitHideUi();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hideUi]);

  // Tap/click background in camera mode to toggle the floating bar cleanly on both mobile and desktop.
  useEffect(() => {
    if (!hideUi) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-camera-hud="true"]')) return;
      if (cameraHudVisible) {
        clearCameraTimer();
        setCameraHudVisible(false);
      } else {
        revealCameraHud(2400);
      }
    };
    const timer = window.setTimeout(() => {
      document.addEventListener('click', onDocClick);
    }, 50);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('click', onDocClick);
    };
  }, [hideUi, cameraHudVisible]);

  useEffect(() => {
    if (usdRateState.source === 'manual') return;
    const controller = new AbortController();
    fetchLiveUsdRate(controller.signal)
      .then((live) => setUsdRateState(live))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const breakdown = useMemo(
    () => hitungFeeCalculator.calculate(input, { usdToIdrRate: usdRateState.rate }),
    [input, usdRateState.rate],
  );

  const handlePatchInput = (patch: Partial<HitungFeeInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
  };

  const handleManualRateChange = (rate: number) => {
    if (rate <= 0) {
      setUsdRateState((prev) => ({ ...prev, rate: 0, source: 'manual' }));
      return;
    }
    setUsdRateState(saveManualUsdRate(rate));
  };

  const handleRefreshRate = async () => {
    setIsRefreshingRate(true);
    try {
      const live = await fetchLiveUsdRate();
      setUsdRateState(live);
      showToast(`Kurs diperbarui: Rp ${Math.round(live.rate).toLocaleString('id-ID')}/USD`);
    } catch {
      showToast('Gagal mengambil kurs live. Menggunakan kurs lokal.');
    } finally {
      setIsRefreshingRate(false);
    }
  };

  const handleCopyWa = async () => {
    const text = formatWhatsAppSummary(input, breakdown, copyMode, projectName);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      showToast(
        copyMode === 'client'
          ? 'Ringkasan WA (Mode Klien) tersalin.'
          : 'Ringkasan WA (Mode Internal) tersalin.',
      );
    } else {
      showToast('Gagal menyalin teks ke clipboard.');
    }
  };

  const handleSave = () => {
    const next = saveCalculationRecord(projectName, input, breakdown);
    setSavedItems(next);
    showToast('Estimasi tersimpan.');
  };

  const handleLoadSaved = (item: SavedCalculation) => {
    setInput(structuredClone(item.input));
    setProjectName(item.label);
    setSavedOpen(false);
    showToast(`Memuat: ${item.label}`);
  };

  const handleDuplicateSaved = (id: string) => {
    setSavedItems(duplicateCalculationRecord(id));
    showToast('Estimasi diduplikat.');
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems(deleteCalculationRecord(id));
    showToast('Estimasi dihapus.');
  };

  const handleExportSaved = () => {
    const json = exportSavedJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hitungfee-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON diunduh.');
  };

  const handleImportSaved = (rawJson: string) => {
    try {
      const { items, addedCount } = importSavedJson(rawJson);
      setSavedItems(items);
      showToast(`${addedCount} estimasi berhasil diimpor.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengimpor file JSON.');
    }
  };

  const handleReset = () => {
    setInput(structuredClone(DEFAULT_HITUNG_FEE_INPUT));
    setProjectName('');
    showToast('Input dikembalikan ke default.');
  };

  const handleToggleSfx = () => {
    setSfxEnabled((prev) => {
      const next = !prev;
      persistSfxEnabled(next);
      return next;
    });
  };

  const handleJumpToSummary = () => {
    document.getElementById('ringkasan-biaya')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCycleDimension = () => {
    setDimension((prev) => {
      const nextIdx = (DIMENSION_ORDER.indexOf(prev) + 1) % DIMENSION_ORDER.length;
      return DIMENSION_ORDER[nextIdx];
    });
  };

  return (
    <>
      <WorldBackdrop dimension={dimension} hideScrim={hideUi} />

      {hideUi ? (
        <div
          data-camera-hud="true"
          onMouseEnter={() => revealCameraHud(0)}
          onMouseLeave={() => {
            clearCameraTimer();
            setCameraHudVisible(false);
          }}
          className="no-print fixed top-0 right-0 z-50 p-3"
        >
          <div
            className={`flex items-center gap-1.5 transition-opacity duration-200 ${
              cameraHudVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <McButton
              sfxEnabled={sfxEnabled}
              onClick={(e) => {
                e.currentTarget.blur();
                handleCycleDimension();
                revealCameraHud(2200);
              }}
              title="Ganti dimensi"
              className="h-[36px] !min-h-[36px] !px-2.5 text-[11px] whitespace-nowrap"
            >
              {dimension === 'overworld' ? 'Overworld' : dimension === 'nether' ? 'Nether' : 'The End'}
            </McButton>
            <McButton
              sfxEnabled={sfxEnabled}
              onClick={(e) => {
                e.currentTarget.blur();
                exitHideUi();
              }}
              aria-label="Tampilkan UI kembali"
              title="Tampilkan UI kembali (F1 / Esc)"
              className="h-[36px] !min-h-[36px] !px-2.5 text-[11px] whitespace-nowrap"
            >
              Tampilkan UI
            </McButton>
          </div>
        </div>
      ) : null}

      <div
        aria-hidden={hideUi}
        className={`no-print relative z-10 min-h-screen flex flex-col w-full overflow-x-hidden transition-opacity duration-200 ${
          hideUi ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
        }`}
      >
        <TopBar
          activeCalculatorId={activeCalculatorId}
          onSelectCalculator={setActiveCalculatorId}
          savedCount={savedItems.length}
          dimension={dimension}
          sfxEnabled={sfxEnabled}
          onOpenSaved={() => setSavedOpen(true)}
          onCycleDimension={handleCycleDimension}
          onToggleSfx={handleToggleSfx}
          onHideUi={enterHideUi}
          onOpenHelp={() => setHelpOpen(true)}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-5 pb-24 lg:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <BasisHargaSection
                input={input}
                sfxEnabled={sfxEnabled}
                onChange={handlePatchInput}
              />
              <LingkupTeknisSection
                input={input}
                breakdown={breakdown}
                sfxEnabled={sfxEnabled}
                onChange={handlePatchInput}
              />
              <AuthPlatformSection
                input={input}
                breakdown={breakdown}
                sfxEnabled={sfxEnabled}
                onChange={handlePatchInput}
              />
              <AddonsSection
                input={input}
                breakdown={breakdown}
                usdRateState={usdRateState}
                isRefreshingRate={isRefreshingRate}
                sfxEnabled={sfxEnabled}
                onChange={handlePatchInput}
                onManualRateChange={handleManualRateChange}
                onRefreshRate={handleRefreshRate}
              />
              <UrgensiInfraSection
                input={input}
                breakdown={breakdown}
                sfxEnabled={sfxEnabled}
                onChange={handlePatchInput}
              />
            </div>

            <aside className="lg:col-span-5 lg:sticky lg:top-5 min-w-0">
              <SummaryPanel
                projectName={projectName}
                onProjectNameChange={setProjectName}
                input={input}
                breakdown={breakdown}
                copyMode={copyMode}
                onCopyModeChange={setCopyMode}
                sfxEnabled={sfxEnabled}
                onCopyWa={handleCopyWa}
                onSave={handleSave}
                onPrint={() => window.print()}
                onReset={handleReset}
              />
            </aside>
          </div>
        </main>

        <footer className="no-print pb-20 lg:pb-6 px-4 text-center text-[12px] text-white/75 mc-shadow-dark">
          calc.ganiworks.my.id · Kalkulator Estimasi Proyek Freelance
        </footer>

        <MobileBottomBar
          totalFee={breakdown.totalFee}
          sfxEnabled={sfxEnabled}
          onJumpToSummary={handleJumpToSummary}
          onCopyWa={handleCopyWa}
        />

        <SavedDrawer
          open={savedOpen}
          items={savedItems}
          sfxEnabled={sfxEnabled}
          onClose={() => setSavedOpen(false)}
          onLoad={handleLoadSaved}
          onDuplicate={handleDuplicateSaved}
          onDelete={handleDeleteSaved}
          onExport={handleExportSaved}
          onImport={handleImportSaved}
        />

        <HelpModal
          open={helpOpen}
          sfxEnabled={sfxEnabled}
          onClose={() => setHelpOpen(false)}
        />

        <Toast message={toastMessage} />
      </div>

      <PrintQuotation projectName={projectName} input={input} breakdown={breakdown} />
    </>
  );
}

export default App;
