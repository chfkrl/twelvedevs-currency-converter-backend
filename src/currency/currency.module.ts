import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { CurrenciesController } from './currency.controller';
import { CurrenciesService } from './currency.service';

@Module({
  imports: [
    HttpModule,
    ConfigModule,
  ],
  controllers: [CurrenciesController],
  providers: [CurrenciesService],
})
export class CurrenciesModule {}
