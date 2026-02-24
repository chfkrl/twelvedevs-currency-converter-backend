# Конвертер валют (BE)
Бэккенд-приложение, которое выступает прослойкой между клиентским приложением и сторонним API, предоставляющими информацию о курсах валют (в данном случае exchangerate-api.com).  
Основные функции: получение списка валют и курсов с кэшированием, управление настройками пользователя.

## Стек технологий
- Node.js (LTS)
- TypeScript
- Express/Nest
- Supabase
- Axios 
- Swagger для документации

## Установка и запуск
1. Клонируйте репозиторий
```bash
git clone https://github.com/chfkrl/twelvedevs-currency-converter-backend/
cd ваш-репозиторий
```
2. Установите зависимости
```bash
npm install
```
3. Создайте .env
```bash
cp .env.example .env
```
4. Откройте .env и заполните:
```bash
SUPABASE_URL = 
SUPABASE_PUBLISHABLE_KEY = 
EXCHANGERATE_API_KEY =
```
5. Запустите в режиме разработки
```bash
npm run start:dev
```
6. Сервер стартует на http://localhost:3000

## Эндпоинты
1. GET /api/currencies - Список поддерживаемых валют. Кэш на 1 час
2. GET /api/rates?base=USD&targets=EUR,GBP,JPY - Курсы для базовой валюты и целевых. Кэш 24 часа в БД + 5 минут в памяти
3. GET/ api/user - Настройки текущего пользователя (base_currency, favorites)
4. POST /api/user - Обновление настроек (body: { base_currency, favorites }). Авторизация: httpOnly кука user_id - генерируется автоматически

