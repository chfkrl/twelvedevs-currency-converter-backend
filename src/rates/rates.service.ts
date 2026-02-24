import { Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ExchangeRateResponse } from '../types/exchange-rate.types';
import { SupabaseService } from '../supabase/supabase.service';
import { UserService } from '../user/user.service';

@Injectable()
export class RatesService {
  private readonly memoryCache = new Map<
    string,
    { rates: Record<string, number>; timestamp: number }
  >();
  private readonly MEMORY_TTL = 5 * 60 * 1000;

  constructor(
    private httpService: HttpService,
    private config: ConfigService,
    private supabase: SupabaseService,
    private userService: UserService,
  ) {}

  async getRates(
    userId: string,
    baseQuery?: string,
    targetsQuery?: string,
  ): Promise<Record<string, number>> {
    const user = await this.userService.getOrCreateUserSettings(userId);

    let base = baseQuery?.toUpperCase().trim();
    if (!base) {
      base = user.base_currency;
    }
    if (!/^[A-Z]{3}$/.test(base)) {
      throw new BadRequestException('Invalid base currency');
    }

    let targets: string[] = [];
    if (targetsQuery) {
      targets = targetsQuery
        .split(',')
        .map((t) => t.trim().toUpperCase())
        .filter((t) => /^[A-Z]{3}$/.test(t));
    }
    if (targets.length === 0) {
      throw new BadRequestException('Target currency required');
    }

    const cacheKey = `${userId}:${base}:${targets.sort().join(',')}`;
    const cached = this.memoryCache.get(cacheKey);
    const now = Date.now();
    if (cached && now - cached.timestamp < this.MEMORY_TTL) {
      console.log(`Rates from memory cache: ${cacheKey}`);
      return cached.rates;
    }

    const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();
    const { data: dbRates, error: dbError } = await this.supabase.clientRef
      .from('rates_cache')
      .select('target_currency, rate, fetched_at')
      .eq('base_currency', base)
      .in('target_currency', targets)
      .gte('fetched_at', oneDayAgo);

    if (dbError) {
      console.error('Database cache error:', dbError);
    }

    if (dbRates && dbRates.length === targets.length) {
      const rates: Record<string, number> = {};
      dbRates.forEach((r) => {
        rates[r.target_currency] = Number(r.rate);
      });
      this.memoryCache.set(cacheKey, { rates, timestamp: now });
      console.log(`Rates from database cache: ${cacheKey}`);
      return rates;
    }

    const apiKey = this.config.get<string>('EXCHANGERATE_API_KEY');
    const url = `https://v6.exchangerate-api.com/v6/${apiKey}/latest/${base}`;

    const response = await firstValueFrom(
      this.httpService.get<ExchangeRateResponse>(url),
    );
    const apiData = response.data;

    if (apiData.result !== 'success') {
      throw new BadRequestException(
        `API error: ${apiData['error-type'] || 'unknown'}`,
      );
    }

    const allRates = apiData.conversion_rates;
    const resultRates: Record<string, number> = {};
    const nowIso = new Date().toISOString();

    for (const target of targets) {
      const rate = allRates[target];
      if (rate === undefined) {
        throw new BadRequestException(`Unsupported target currency: ${target}`);
      }
      resultRates[target] = rate;

      await this.supabase.clientRef.from('rates_cache').upsert(
        {
          base_currency: base,
          target_currency: target,
          rate,
          fetched_at: nowIso,
        },
        {
          onConflict: 'base_currency,target_currency',
          ignoreDuplicates: false,
        },
      );
    }

    this.memoryCache.set(cacheKey, { rates: resultRates, timestamp: now });
    console.log(`Rates fetched from API and cached: ${cacheKey}`);

    return resultRates;
  }
}
