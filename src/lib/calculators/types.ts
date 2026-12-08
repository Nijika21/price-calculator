export type FrontendComplexity = 'mudah' | 'sedang' | 'rumit';
export type PlatformType = 'website' | 'mobile' | 'web_mobile';
export type UrgencyLevel = 'normal' | 'kejar_tayang' | 'asap';
export type RevisionPolicy = 1 | 2 | 3;

export interface LoginOptions {
  manual: boolean;
  google: boolean;
  apple: boolean;
  facebook: boolean;
}

export interface AddonOptions {
  payment: boolean;
  realtime: boolean;
  cronQueue: boolean;
  exportImport: boolean;
  multiLang: boolean;
  pushNotif: boolean;
  playStore: boolean;
  appStore: boolean;
}

export interface HitungFeeInput {
  workedBefore: boolean;
  lastSalary: number;
  laptopPrice: number;
  crudCount: number;
  logins: LoginOptions;
  relationsCount: number;
  frontend: FrontendComplexity;
  librariesCount: number;
  platform: PlatformType;
  addons: AddonOptions;
  urgency: UrgencyLevel;
  needInfra: boolean;
  vpsPrice: number;
  domainPrice: number;
  revisionPolicy: RevisionPolicy;
}

export interface CalculationContext {
  usdToIdrRate: number;
}

export interface HitungFeeBreakdown {
  basisHarga: number;
  crudFee: number;
  loginFee: number;
  relationsFee: number;
  frontendFee: number;
  librariesFee: number;
  platformFee: number;
  addonsFee: number;
  appStoreFee: number;
  componentsSubtotal: number;
  overhead: number;
  urgencyFee: number;
  subtotalKompleksitas: number;
  infraFee: number;
  isFloorActive: boolean;
  totalFee: number;
  hargaNet: number;
  saranMaintenance: number;
  biayaRevisiLuarKuota: number;
  saranDP: number;
  usdToIdrRateUsed: number;
}

export interface PriceCalculator<TInput, TBreakdown> {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
  readonly icon: string;
  readonly defaultInput: TInput;
  calculate(input: TInput, context: CalculationContext): TBreakdown;
}
