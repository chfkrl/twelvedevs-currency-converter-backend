import {
  Controller,
  Get,
  Query,
  Req,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { RatesService } from './rates.service';
import { RatesQueryDto } from './dto/rates-query.dto';

@ApiTags('Rates')
@Controller('/rates')
export class RatesController {
  constructor(private readonly ratesService: RatesService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить курсы обмена для базовой и целевых валют',
    description:
      'Возвращает объект с курсами для указанных целевых валют относительно базовой (если не указана, то по умолчанию USD). ' +
      'Данные кэшируются на 24 часа в БД + 5 минут в памяти для одинаковых запросов',
  })
  @ApiQuery({
    name: 'base',
    required: false,
    type: String,
    example: 'USD',
    description: 'Базовая валюта (если не указана, то из настроек)',
  })
  @ApiQuery({
    name: 'targets',
    required: true,
    type: String,
    example: 'EUR,GBP,JPY',
    description: 'Целевые валюты через запятую',
  })
  @ApiResponse({
    status: 200,
    description: 'Объект с курсами',
    content: {
      'application/json': {
        example: {
          EUR: 0.9245,
          GBP: 0.7853,
          JPY: 154.12,
        },
      },
    },
  })
  @ApiResponse({
    description: 'Некорректные параметры',
    content: {
      'application/json': {
        example: {
          statusCode: 400,
          message: 'Target currency required',
          error: 'Bad Request',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Ошибка сервера или внешнего API',
    content: {
      'application/json': {
        example: {
          statusCode: 500,
          message: 'Unable to fetch rates',
          error: 'Internal Server Error',
        },
      },
    },
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  )
  async getRates(@Req() req: Request, @Query() query: RatesQueryDto) {
    const userId = req.userId as string;

    return this.ratesService.getRates(userId, query.base, query.targets);
  }
}
