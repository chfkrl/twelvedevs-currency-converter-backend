import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('User')
@Controller('/user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  @ApiOperation({
    summary: 'Получить настройки текущего пользователя',
    description:
      'Возвращает base_currency и favorites пользователя (если пользователь не найден, то создается автоматически с значениями по умолчанию). ' +
      'Требуется httpOnly-кука user_id (генерируется автоматически при первом запросе).',
  })
  @ApiResponse({
    status: 200,
    description: 'Настройки пользователя',
    content: {
      'application/json': {
        example: {
          base_currency: 'USD',
          favorites: ['EUR', 'GBP', 'JPY'],
        },
      },
    },
  })
  @ApiResponse({
    description: 'Отсутствует user_id в куках',
    content: {
      'application/json': {
        example: {
          statusCode: 401,
          message: 'User ID not found',
          error: 'Unauthorized',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Ошибка валидации или другие проблемы',
  })
  async getSettings(@Req() req: Request) {
    const userId = req.userId;

    if (!userId) {
      throw new Error('User ID not found');
    }

    return this.userService.getOrCreateUserSettings(userId);
  }

  @Post()
  @ApiOperation({
    summary: 'Обновить настройки пользователя',
    description:
      'Обновляет base_currency и/или favorites. Требуется httpOnly-кука user_id',
  })
  @ApiResponse({
    status: 200,
    description: 'Настройки успешно обновлены',
    content: {
      'application/json': {
        example: {
          message: 'Settings updated',
        },
      },
    },
  })
  @ApiResponse({
    description: 'Отсутствует user_id в куках',
    content: {
      'application/json': {
        example: {
          statusCode: 401,
          message: 'User ID not found',
          error: 'Unauthorized',
        },
      },
    },
  })
  @ApiResponse({
    description: 'Ошибка входных данных',
    content: {
      'application/json': {
        example: {
          statusCode: 400,
          message: ['Nothing to update'],
          error: 'Bad Request',
        },
      },
    },
  })
  @UsePipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  async updateSettings(@Req() req: Request, @Body() dto: UpdateUserDto) {
    const userId = req.userId;

    if (!userId) {
      throw new Error('User ID not found');
    }

    return this.userService.updateUsersSettings(userId, dto);
  }
}
