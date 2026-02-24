import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ExchangeRateCodesResponse } from '../types/exchange-rate.types';

@Injectable()
export class CurrenciesService {
  private cachedCurrencies: string[] | null = null;
  private cacheTimestamp: number = 0;
  private readonly CACHE_TTL = 60 * 60 * 1000;

  constructor(
    private httpService: HttpService,
    private config: ConfigService,
  ) {}
  async getSupportedCurrencies(): Promise<string[]> {
    const now = Date.now();

    if (this.cachedCurrencies && now - this.cacheTimestamp < this.CACHE_TTL) {
      console.log('Currencies from cache');
      return this.cachedCurrencies;
    }

    const apiKey = this.config.get<string>('EXCHANGERATE_API_KEY');
    if (!apiKey) {
      throw new Error('EXCHANGERATE_API_KEY not set');
    }

    const url = `https://v6.exchangerate-api.com/v6/${apiKey}/codes`;

    try {
      const response = await firstValueFrom(
        this.httpService.get<ExchangeRateCodesResponse>(url),
      );

      const result = response.data as ExchangeRateCodesResponse;

      if (!result || typeof result !== 'object' || !('result' in result)) {
        throw new Error('Invalid API response');
      }

      if (result.result !== 'success') {
        throw new Error(
          `ExchangeRate API error: ${result['error-type'] || 'unknown'}`,
        );
      }

      if (!Array.isArray(result.supported_codes)) {
        throw new Error('Is not an array');
      }

      const currencies = result.supported_codes
        .filter(([code]) => typeof code === 'string' && code.length === 3)
        .map(([code]) => code);

      this.cachedCurrencies = currencies;
      this.cacheTimestamp = now;

      console.log('Currencies from API and cached');

      return currencies;
    } catch (err) {
      console.error('Failed to fetch currencies:', err);
      throw new Error('Unable to fetch supported currencies');
    }
  }
}
