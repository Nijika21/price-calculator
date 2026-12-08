import { describe, expect, it } from 'vitest';
import { calculateHitungFee, DEFAULT_HITUNG_FEE_INPUT } from './hitungFee';
import type { HitungFeeInput } from './types';

const VERIFICATION_INPUT_1: HitungFeeInput = {
  workedBefore: false,
  lastSalary: 0,
  laptopPrice: 11_000_000,
  crudCount: 20,
  logins: {
    manual: true,
    google: false,
    apple: false,
    facebook: false,
  },
  relationsCount: 11,
  frontend: 'sedang',
  librariesCount: 7,
  platform: 'web_mobile',
  addons: {
    payment: false,
    realtime: false,
    cronQueue: true,
    exportImport: false,
    multiLang: true,
    pushNotif: true,
    playStore: false,
    appStore: false,
  },
  urgency: 'normal',
  needInfra: false,
  vpsPrice: 0,
  domainPrice: 0,
  revisionPolicy: 2,
};

describe('HitungFeeCalculator', () => {
  it('matches spec verification scenario #1 to the exact rupiah', () => {
    const result = calculateHitungFee(VERIFICATION_INPUT_1, { usdToIdrRate: 16_500 });

    expect(result.basisHarga).toBe(3_500_000);
    expect(result.componentsSubtotal).toBe(17_460_000);
    expect(result.overhead).toBe(1_746_000);
    expect(result.urgencyFee).toBe(0);
    expect(result.isFloorActive).toBe(false);
    expect(result.totalFee).toBe(19_206_000);
    expect(result.hargaNet).toBe(17_285_400);
    expect(result.saranMaintenance).toBe(1_920_600);
    expect(result.biayaRevisiLuarKuota).toBe(960_000);
    expect(result.saranDP).toBe(9_603_000);
  });

  it('matches spec verification scenario #2 with dynamic App Store ($99 * rate * 1.25) + 10% overhead', () => {
    const rate = 2_192_479.0909 / (99 * 1.25);
    const result = calculateHitungFee(
      {
        ...VERIFICATION_INPUT_1,
        addons: {
          ...VERIFICATION_INPUT_1.addons,
          appStore: true,
        },
      },
      { usdToIdrRate: rate },
    );

    expect(result.subtotalKompleksitas).toBe(21_617_727);
    expect(result.totalFee).toBe(21_617_727);
  });

  it('applies basisHarga as a floor only when subtotalKompleksitas is lower', () => {
    const smallProject: HitungFeeInput = {
      ...DEFAULT_HITUNG_FEE_INPUT,
      workedBefore: false,
      laptopPrice: 9_000_000, // floor = 3.000.000
      crudCount: 1, // 500k
      logins: { manual: false, google: false, apple: false, facebook: false },
      relationsCount: 0,
      frontend: 'mudah', // 1.000.000
      librariesCount: 0,
      platform: 'website', // 0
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
      needInfra: true,
      vpsPrice: 200_000,
      domainPrice: 150_000, // infra = 450.000
    };

    const result = calculateHitungFee(smallProject, { usdToIdrRate: 16_500 });
    expect(result.basisHarga).toBe(3_000_000);
    expect(result.subtotalKompleksitas).toBe(1_650_000);
    expect(result.isFloorActive).toBe(true);
    expect(result.infraFee).toBe(450_000);
    expect(result.totalFee).toBe(3_450_000);
  });

  it('caps basisHarga at Rp 3.500.000 for high salary', () => {
    const result = calculateHitungFee(
      {
        ...DEFAULT_HITUNG_FEE_INPUT,
        workedBefore: true,
        lastSalary: 15_000_000,
      },
      { usdToIdrRate: 16_500 },
    );

    expect(result.basisHarga).toBe(3_500_000);
  });

  it('calculates urgency multipliers (+25% and +50%) on (S + overhead)', () => {
    const urgent = calculateHitungFee(
      { ...VERIFICATION_INPUT_1, urgency: 'kejar_tayang' },
      { usdToIdrRate: 16_500 },
    );
    const asap = calculateHitungFee(
      { ...VERIFICATION_INPUT_1, urgency: 'asap' },
      { usdToIdrRate: 16_500 },
    );

    expect(urgent.urgencyFee).toBe(4_801_500);
    expect(urgent.totalFee).toBe(24_007_500);
    expect(asap.urgencyFee).toBe(9_603_000);
    expect(asap.totalFee).toBe(28_809_000);
  });

  it('keeps revisionPolicy as non-pricing contract metadata', () => {
    const r1 = calculateHitungFee({ ...VERIFICATION_INPUT_1, revisionPolicy: 1 }, { usdToIdrRate: 16_500 });
    const r3 = calculateHitungFee({ ...VERIFICATION_INPUT_1, revisionPolicy: 3 }, { usdToIdrRate: 16_500 });
    expect(r1.totalFee).toBe(r3.totalFee);
  });
});
