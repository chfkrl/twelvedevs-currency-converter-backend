import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { RatesController } from './rates.controller';
import { RatesService } from './rates.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [HttpModule, ConfigModule, UserModule],
  controllers: [RatesController],
  providers: [RatesService, SupabaseService],
})
export class RatesModule {}
