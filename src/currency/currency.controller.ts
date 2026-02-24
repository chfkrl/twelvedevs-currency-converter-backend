import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CurrenciesService } from './currency.service';

@ApiTags('Currencies')
@Controller('/currencies')
export class CurrenciesController {
  constructor(private readonly currenciesService: CurrenciesService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить список поддерживаемых валют',
    description:
      'Возвращает массив 3-буквенных кодов валют. Данные кэшируются на 1 час',
  })
  @ApiResponse({
    status: 200,
    description: 'Массив кодов валют',
    example: ['USD', 'EUR', 'RUB', '...'],
  })
  @ApiResponse({
    status: 500,
    description: 'Ошибка сервера или проблемы с внешним API',
    content: {
      'application/json': {
        example: {
          statusCode: 500,
          message: 'Unable to fetch supported currencies',
          error: 'Internal Server Error',
        },
      },
    },
  })
  async getCurrencies() {
    const currencies = await this.currenciesService.getSupportedCurrencies();
    return currencies;
  }
}
