# DB Coursework — Food Delivery System

Backend-система сервісу доставки їжі.

## Опис проєкту

Курсова робота з дисципліни «Бази даних», присвячена проєктуванню та реалізації реляційної бази даних для інформаційної системи сервісу доставки їжі.

Система забезпечує роботу з клієнтами, ресторанами, меню, замовленнями, оплатами та кур'єрами. Реалізовано основні операції з базою даних, транзакційну обробку замовлень і аналітичні запити.

## Технології

- JavaScript
- Node.js 22
- Express.js
- PostgreSQL 17.5
- Prisma ORM
- Docker Compose
- Vitest
- Supertest

## Функціональність

- Управління клієнтами: створення, перегляд, оновлення та видалення.
- Створення замовлень із кількома стравами.
- Перевірка даних перед створенням замовлення.
- Транзакційне створення замовлення разом із позиціями та оплатою.
- Оновлення статусу замовлення з використанням оптимістичного блокування.
- Перегляд замовлень клієнта.
- Перегляд меню ресторану з фільтрацією та пагінацією.
- Отримання аналітичної статистики ресторанів.

## База даних

База даних реалізована в PostgreSQL за допомогою Prisma ORM.

Основні сутності:

- Customer — клієнти.
- Address — адреси клієнтів.
- Restaurant — ресторани.
- Category — категорії меню.
- Dish — страви.
- Courier — кур'єри.
- Orders — замовлення.
- OrderItem — позиції замовлення.
- Payment — оплати.
- RestaurantReview — відгуки про ресторани.

Схема використовує первинні та зовнішні ключі, обмеження цілісності, індекси й транзакції.

## API

Основні маршрути:

| Метод | Маршрут | Призначення |
|---|---|---|
| GET | `/health` | Перевірка стану сервера та БД |
| GET | `/api/customers` | Отримання всіх клієнтів |
| GET | `/api/customers/:id` | Отримання клієнта |
| POST | `/api/customers` | Створення клієнта |
| PUT | `/api/customers/:id` | Оновлення клієнта |
| DELETE | `/api/customers/:id` | Видалення клієнта |
| POST | `/api/orders` | Створення замовлення |
| GET | `/api/orders/customers/:id` | Замовлення клієнта |
| PATCH | `/api/orders/:id/status` | Оновлення статусу замовлення |
| GET | `/api/restaurants/:id/menu` | Отримання меню ресторану |
| GET | `/api/restaurants/analytics` | Аналітика ресторанів |

## Документація

Додаткові матеріали знаходяться в папці `docs/`:

- `schema.md` — структура бази даних, таблиці, зв'язки та обмеження.
- `queries.md` — SQL-запити, аналітика та транзакції.
- `ER_Diagram.png` — зображення ER-діаграми.

## Запуск проєкту через Docker Compose

### 1. Клонування репозиторію

```bash
git clone https://github.com/KirillNikiforov2007/DB_coursework_food-delivery.git
cd DB_coursework_food-delivery
```

### 2. Налаштування змінних середовища

У кореневій папці проєкту створити файл `.env.docker` і додати:

```env
POSTGRES_PASSWORD=your_password
```

Замість `your_password` вказати власний пароль PostgreSQL.

### 3. Запуск контейнерів

```bash
docker compose --env-file .env.docker up --build -d
```

Docker Compose запустить PostgreSQL і backend-додаток. Під час запуску додатку автоматично генерується Prisma Client та застосовуються міграції бази даних.

### 4. Перевірка роботи

Відкрити в браузері:

`http://localhost:3000/health`

Очікувана відповідь:

```json
{
  "status": "OK",
  "database": "Connected"
}
```

### 5. Зупинка контейнерів

```bash
docker compose --env-file .env.docker stop
```

## Структура проєкту

```text
DB_coursework_food-delivery/
├── docs/
│   ├── schema.md
│   ├── queries.md
│   └── ER_Diagram.png
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── app.js
│   ├── db.js
│   └── server.js
├── tests/
│   ├── integration/
│   └── unit/
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── prisma.config.ts
├── package.json
├── package-lock.json
└── README.md
```

## Статус проєкту
Основна функціональність backend-додатку реалізована. Модульні та інтеграційні тести проходять успішно. Docker Compose налаштований і перевірений. Документація проєкту підготовлена.