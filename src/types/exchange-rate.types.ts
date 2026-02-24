export interface ExchangeRateCodesResponse {
  result: string;
  supported_codes: [string, string][];
}

export interface ExchangeRateResponse {
  result: string;
  base_code: string;
  conversion_rates: Record<string, number>;
  'error-type'?: string;
}
