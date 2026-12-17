# SQL-запити та аналітика

## 1. Отримання меню ресторану

**Бізнес-питання:** які доступні страви пропонує вибраний ресторан і скільки вони коштують?

**SQL-запит:**

```sql
SELECT
    d."DishID",
    d."Name",
    d."Description",
    d."Price",
    c."Name" AS "CategoryName"
FROM "Dish" d
INNER JOIN "Category" c
    ON d."CategoryID" = c."CategoryID"
WHERE c."RestaurantID" = $1
    AND d."IsAvailable" = TRUE
ORDER BY d."Price" ASC
LIMIT $2 OFFSET $3;
```

**Пояснення:**
- INNER JOIN об'єднує таблиці Dish і Category.
- WHERE відбирає страви конкретного ресторану, які доступні для замовлення.
- ORDER BY сортує страви за зростанням ціни.
- LIMIT та OFFSET забезпечують пагінацію результатів.

Параметри:
- `$1` — ідентифікатор ресторану.
- `$2` — кількість записів для отримання.
- `$3` — кількість записів, які потрібно пропустити.

**Приклад результату:**

| DishID | Name | Price | CategoryName |
|---|---|---:|---|
| 1 | Gotham Burger | 185.00 | Main Courses |
| 2 | Chocolate Cake | 120.00 | Desserts |

Наведені значення є прикладом формату результату.

## 2. Отримання замовлень клієнта

**Бізнес-питання:** які замовлення зробив конкретний клієнт, у яких ресторанах та який статус їхньої оплати?

**SQL-запит:**

```sql
SELECT
    o."OrderID",
    o."OrderDateTime",
    o."Status",
    o."TotalAmount",
    r."Name" AS "RestaurantName",
    p."PaymentMethod",
    p."PaymentStatus"
FROM "Orders" o
INNER JOIN "Restaurant" r
    ON o."RestaurantID" = r."RestaurantID"
LEFT JOIN "Payment" p
    ON o."OrderID" = p."OrderID"
WHERE o."CustomerID" = $1
ORDER BY o."OrderDateTime" DESC
LIMIT $2 OFFSET $3;
```

**Пояснення:**
- INNER JOIN об'єднує замовлення з відповідними ресторанами.
- LEFT JOIN додає інформацію про оплату, якщо вона існує.
- WHERE відбирає замовлення конкретного клієнта.
- ORDER BY сортує замовлення від найновіших до найстаріших.
- LIMIT та OFFSET забезпечують пагінацію.

Параметри:
- `$1` — ідентифікатор клієнта.
- `$2` — кількість записів для отримання.
- `$3` — кількість записів, які потрібно пропустити.

**Приклад результату:**

| OrderID | Status | TotalAmount | RestaurantName | PaymentMethod | PaymentStatus |
|---|---|---:|---|---|---|
| 1 | Delivered | 408.00 | Wayne Bistro | Card | Paid |
| 2 | Preparing | 89.00 | Daily Planet Cafe | Cash | Pending |

Наведені значення є прикладом формату результату.

## 3. Аналітичний запит

**Бізнес-питання:** які ресторани мають найбільший дохід, скільки замовлень вони отримали та скільки страв було продано?

**SQL-запит:**

```sql
WITH order_details AS (
    SELECT
        r."RestaurantID",
        r."Name" AS "RestaurantName",
        o."OrderID",
        o."TotalAmount",
        SUM(oi."Quantity") AS "TotalDishesSold"
    FROM "Restaurant" r
    INNER JOIN "Orders" o
        ON r."RestaurantID" = o."RestaurantID"
    INNER JOIN "Customer" c
        ON o."CustomerID" = c."CustomerID"
    INNER JOIN "OrderItem" oi
        ON o."OrderID" = oi."OrderID"
    INNER JOIN "Dish" d
        ON oi."DishID" = d."DishID"
    WHERE o."Status" <> 'Cancelled'
    GROUP BY
        r."RestaurantID",
        r."Name",
        o."OrderID",
        o."TotalAmount"
),
restaurant_stats AS (
    SELECT
        "RestaurantID",
        "RestaurantName",
        COUNT("OrderID") AS "TotalOrders",
        SUM("TotalDishesSold") AS "TotalDishesSold",
        SUM("TotalAmount") AS "TotalRevenue",
        AVG("TotalAmount") AS "AverageOrderAmount"
    FROM order_details
    GROUP BY "RestaurantID", "RestaurantName"
    HAVING COUNT("OrderID") >= 1
)
SELECT
    *,
    RANK() OVER (ORDER BY "TotalRevenue" DESC) AS "RevenueRank"
FROM restaurant_stats
ORDER BY "RevenueRank";
```

**Пояснення:**

Запит складається з двох CTE та основного SELECT.

1. `order_details`:
   - об'єднує таблиці Restaurant, Orders, Customer, OrderItem та Dish;
   - виключає скасовані замовлення;
   - групує дані за рестораном і замовленням;
   - обчислює кількість проданих страв у кожному замовленні.

2. `restaurant_stats`:
   - групує замовлення за ресторанами;
   - COUNT обчислює кількість замовлень;
   - SUM обчислює кількість проданих страв і загальний дохід;
   - AVG обчислює середню суму замовлення;
   - HAVING залишає ресторани, які мають хоча б одне замовлення.

3. Основний SELECT:
   - RANK() визначає місце кожного ресторану за загальним доходом;
   - ORDER BY сортує результати за рейтингом.

**Використані можливості SQL:**
- INNER JOIN — об'єднання п'яти таблиць.
- WHERE — фільтрація скасованих замовлень.
- GROUP BY — групування даних.
- HAVING — фільтрація агрегованих результатів.
- COUNT, SUM, AVG — агрегатні функції.
- CTE — структурування складного запиту.
- RANK() OVER — віконна функція для ранжування ресторанів.

**Приклад результату:**

| RestaurantName | TotalOrders | TotalDishesSold | TotalRevenue | AverageOrderAmount | RevenueRank |
|---|---:|---:|---:|---:|---:|
| Wayne Bistro | 1 | 2 | 408.00 | 408.00 | 1 |
| Amazon Kitchen | 1 | 3 | 358.00 | 358.00 | 2 |
| Atlantis Seafood | 1 | 2 | 329.00 | 329.00 | 3 |

Наведені значення є прикладом формату результату, а не гарантованим актуальним результатом виконання запиту.

## 4. Транзакції та цілісність даних

### Створення замовлення

Створення замовлення виконується в межах транзакції.

Операція включає:
- перевірку існування клієнта, адреси, ресторану та страв;
- перевірку доступності страв і їх належності до вибраного ресторану;
- створення замовлення;
- створення позицій замовлення;
- створення запису оплати.

Якщо під час виконання операції виникає помилка, транзакція скасовується (ROLLBACK). Завдяки цьому частково створені дані не залишаються в базі.

### Оновлення статусу замовлення

Оновлення статусу замовлення виконується в транзакції з використанням оптимістичного блокування.

Перед оновленням перевіряється поточний статус замовлення. Зміна виконується лише тоді, коли він відповідає очікуваному значенню.

Якщо інший запит уже змінив статус, оновлення не виконується та повертається помилка конфлікту (HTTP 409 Conflict). Це дозволяє уникнути некоректних змін у разі одночасного оновлення одного замовлення кількома запитами.