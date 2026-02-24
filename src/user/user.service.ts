import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class UserService {
  constructor(private supabase: SupabaseService) {}

  async getOrCreateUserSettings(userId: string) {
    const { data, error } = await this.supabase.clientRef
      .from('users_settings')
      .select('base_currency, favorites')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase error: ${error.message}`);
    }

    if (!data) {
      const newUser = {
        user_id: userId,
        base_currency: 'USD',
        favorites: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data: inserted, error: insertError } =
        await this.supabase.clientRef
          .from('users_settings')
          .insert([newUser])
          .select('base_currency, favorites')
          .single();

      if (insertError) {
        throw new Error(`Failed to create user: ${insertError.message}`);
      }

      return {
        base_currency:
          (inserted.base_currency as string)?.toUpperCase() ?? 'USD',
        favorites: Array.isArray(inserted.favorites)
          ? inserted.favorites.map((c: any) => String(c).toUpperCase())
          : [],
      };
    }

    return {
      base_currency: (data.base_currency as string)?.toUpperCase() ?? 'USD',
      favorites: Array.isArray(data.favorites)
        ? data.favorites.map((c: any) => String(c).toUpperCase())
        : [],
    };
  }

  async updateUsersSettings(
    userId: string,
    dto: { base_currency?: string; favorites?: string[] },
  ) {
    const updateData: { base_currency?: string; favorites?: string[] } = {};

    if (dto.base_currency !== undefined) {
      updateData.base_currency = dto.base_currency.toUpperCase().trim();
    }
    if (dto.favorites !== undefined) {
      updateData.favorites = Array.isArray(dto.favorites)
        ? dto.favorites.map((code) => String(code).toUpperCase().trim())
        : [];
    }

    if (Object.keys(updateData).length === 0)
      return { message: 'Nothing to update' };

    const { error } = await this.supabase.clientRef
      .from('users_settings')
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);

    if (error) throw new Error(error.message);

    return { message: 'Settings updated' };
  }
}
