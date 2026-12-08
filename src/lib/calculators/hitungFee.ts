import type {
  CalculationContext,
  FrontendComplexity,
  HitungFeeBreakdown,
  HitungFeeInput,
  PlatformType,
  PriceCalculator,
  UrgencyLevel,
} from './types';

export const HITUNG_FEE_RATES = {
  BASIS_HARGA_CAP: 3_500_000,
  CRUD_PER_ITEM: 500_000,
  LOGIN: {
    manual: 700_000,
    google: 300_000,
    apple: 300_000,
    facebook: 300_000,
  },
  RELATION_PER_ITEM: 50_000,
  FRONTEND: {
    mudah: 1_000_000,
    sedang: 2_000_000,
    rumit: 3_000_000,
  } satisfies Record<FrontendComplexity, number>,
  LIBRARY_PER_ITEM: 30_000,
  PLATFORM: {
    website: 0,
    mobile: 1_500_000,
    web_mobile: 2_500_000,
  } satisfies Record<PlatformType, number>,
  ADDONS: {
    payment: 2_500_000,
    realtime: 1_000_000,
    cronQueue: 500_000,
    exportImport: 300_000,
    multiLang: 500_000,
    pushNotif: 500_000,
    playStore: 560_000,
  },
  APP_STORE_USD: 99,
  APP_STORE_MULTIPLIER: 1.25,
  OVERHEAD_RATE: 0.1,
  URGENCY_MULTIPLIER: {
    normal: 0,
    kejar_tayang: 0.25,
    asap: 0.5,
  } satisfies Record<UrgencyLevel, number>,
  INFRA_SETUP_FEE: 100_000,
  NET_RATIO: 0.9,
  MAINTENANCE_RATIO: 0.1,
  REVISION_RATIO: 0.05,
  REVISION_ROUNDING_UNIT: 10_000,
  DP_RATIO: 0.5,
} as const;

export const DEFAULT_HITUNG_FEE_INPUT: HitungFeeInput = {
  workedBefore: false,
  lastSalary: 7_000_000,
  laptopPrice: 11_000_000,
  crudCount: 5,
  logins: {
    manual: true,
    google: false,
    apple: false,
    facebook: false,
  },
  relationsCount: 4,
  frontend: 'sedang',
  librariesCount: 3,
  platform: 'website',
  addons: {
    payment: false,
    realtime: false,
    cronQueue: false,
    exportImport: false,
    multiLang: false,
    pushNotif: false,
    playStore: false,
    appStore: false,
  },
  urgency: 'normal',
  needInfra: false,
  vpsPrice: 250_000,
  domainPrice: 200_000,
  revisionPolicy: 2,
};

function safeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function calculateHitungFee(
  input: HitungFeeInput,
  context: CalculationContext,
): HitungFeeBreakdown {
  const usdRate = safeNonNegative(context.usdToIdrRate);

  const he = input.workedBefore
    ? safeNonNegative(input.lastSalary) / 2
    : safeNonNegative(input.laptopPrice) / 3;
  const basisHarga = Math.min(he, HITUNG_FEE_RATES.BASIS_HARGA_CAP);

  const crudFee = safeNonNegative(input.crudCount) * HITUNG_FEE_RATES.CRUD_PER_ITEM;
  const loginFee =
    (input.logins.manual ? HITUNG_FEE_RATES.LOGIN.manual : 0) +
    (input.logins.google ? HITUNG_FEE_RATES.LOGIN.google : 0) +
    (input.logins.apple ? HITUNG_FEE_RATES.LOGIN.apple : 0) +
    (input.logins.facebook ? HITUNG_FEE_RATES.LOGIN.facebook : 0);

  const relationsFee = safeNonNegative(input.relationsCount) * HITUNG_FEE_RATES.RELATION_PER_ITEM;
  const frontendFee = HITUNG_FEE_RATES.FRONTEND[input.frontend];
  const librariesFee = safeNonNegative(input.librariesCount) * HITUNG_FEE_RATES.LIBRARY_PER_ITEM;
  const platformFee = HITUNG_FEE_RATES.PLATFORM[input.platform];

  const appStoreFee = input.addons.appStore
    ? HITUNG_FEE_RATES.APP_STORE_USD * usdRate * HITUNG_FEE_RATES.APP_STORE_MULTIPLIER
    : 0;

  const addonsFee =
    (input.addons.payment ? HITUNG_FEE_RATES.ADDONS.payment : 0) +
    (input.addons.realtime ? HITUNG_FEE_RATES.ADDONS.realtime : 0) +
    (input.addons.cronQueue ? HITUNG_FEE_RATES.ADDONS.cronQueue : 0) +
    (input.addons.exportImport ? HITUNG_FEE_RATES.ADDONS.exportImport : 0) +
    (input.addons.multiLang ? HITUNG_FEE_RATES.ADDONS.multiLang : 0) +
    (input.addons.pushNotif ? HITUNG_FEE_RATES.ADDONS.pushNotif : 0) +
    (input.addons.playStore ? HITUNG_FEE_RATES.ADDONS.playStore : 0) +
    appStoreFee;

  const componentsSubtotal =
    crudFee +
    loginFee +
    relationsFee +
    frontendFee +
    librariesFee +
    platformFee +
    addonsFee;

  const overhead = componentsSubtotal * HITUNG_FEE_RATES.OVERHEAD_RATE;
  const urgencyMultiplier = HITUNG_FEE_RATES.URGENCY_MULTIPLIER[input.urgency];
  const urgencyFee = (componentsSubtotal + overhead) * urgencyMultiplier;
  const subtotalKompleksitas = componentsSubtotal + overhead + urgencyFee;

  const infraFee = input.needInfra
    ? safeNonNegative(input.vpsPrice) +
      safeNonNegative(input.domainPrice) +
      HITUNG_FEE_RATES.INFRA_SETUP_FEE
    : 0;

  const isFloorActive = basisHarga > subtotalKompleksitas;
  const totalFee = Math.round(Math.max(subtotalKompleksitas, basisHarga) + infraFee);

  const hargaNet = Math.round(totalFee * HITUNG_FEE_RATES.NET_RATIO);
  const saranMaintenance = Math.round(totalFee * HITUNG_FEE_RATES.MAINTENANCE_RATIO);
  const biayaRevisiLuarKuota =
    Math.round(
      (totalFee * HITUNG_FEE_RATES.REVISION_RATIO) / HITUNG_FEE_RATES.REVISION_ROUNDING_UNIT,
    ) * HITUNG_FEE_RATES.REVISION_ROUNDING_UNIT;
  const saranDP = Math.round(totalFee * HITUNG_FEE_RATES.DP_RATIO);

  return {
    basisHarga: Math.round(basisHarga),
    crudFee: Math.round(crudFee),
    loginFee: Math.round(loginFee),
    relationsFee: Math.round(relationsFee),
    frontendFee: Math.round(frontendFee),
    librariesFee: Math.round(librariesFee),
    platformFee: Math.round(platformFee),
    addonsFee: Math.round(addonsFee),
    appStoreFee: Math.round(appStoreFee),
    componentsSubtotal: Math.round(componentsSubtotal),
    overhead: Math.round(overhead),
    urgencyFee: Math.round(urgencyFee),
    subtotalKompleksitas: Math.round(subtotalKompleksitas),
    infraFee: Math.round(infraFee),
    isFloorActive,
    totalFee,
    hargaNet,
    saranMaintenance,
    biayaRevisiLuarKuota,
    saranDP,
    usdToIdrRateUsed: usdRate,
  };
}

export const hitungFeeCalculator: PriceCalculator<HitungFeeInput, HitungFeeBreakdown> = {
  id: 'hitung-fee',
  name: 'HitungFee',
  subtitle: 'Estimasi proyek web & mobile freelance',
  icon: '/textures/mc/crafting_table_front.png',
  defaultInput: DEFAULT_HITUNG_FEE_INPUT,
  calculate: calculateHitungFee,
};
