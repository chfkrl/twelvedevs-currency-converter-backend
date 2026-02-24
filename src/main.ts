import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('Currency Converter API')
    .setDescription(
      'Backend-приложение к ExchangeRate API для помощи в конвертации валют',
    )
    .setVersion('1.0')
    .addTag('User', 'Настройки пользователя')
    .addTag('Currencies', 'Список валют')
    .addTag('Rates', 'Курсы валют')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
