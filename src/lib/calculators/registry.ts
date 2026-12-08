import { hitungFeeCalculator } from './hitungFee';

export const CALCULATOR_REGISTRY = [hitungFeeCalculator] as const;

export type CalculatorId = (typeof CALCULATOR_REGISTRY)[number]['id'];

export const DEFAULT_CALCULATOR_ID: CalculatorId = 'hitung-fee';
