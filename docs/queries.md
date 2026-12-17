# SQL-запити та аналітика

## 1. Отримання меню ресторану

Запит повертає доступні страви вибраного ресторану. Використовуються JOIN для зв'язку страв із категоріями, WHERE для фільтрації, ORDER BY для сортування та LIMIT/OFFSET для пагінації.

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

## 2. Отримання замовлень клієнта

Запит повертає замовлення конкретного клієнта разом з інформацією про ресторан та оплату. Результати сортуються за датою створення.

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

## 3. Аналітичний запит

Аналітичний запит формує статистику для кожного ресторану: кількість замовлень, кількість проданих страв, загальний дохід, середню суму замовлення та рейтинг ресторанів за доходом.

Для реалізації використовуються CTE, INNER JOIN, GROUP BY, HAVING, агрегатні функції та віконна функція RANK().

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

## 4. Транзакції та цілісність даних

Створення замовлення виконується в межах транзакції. Вона включає перевірку клієнта, адреси, ресторану та страв, створення замовлення, його позицій і платежу.

Якщо під час операції виникає помилка, транзакція скасовується, тому частково створені дані не залишаються в базі.

Оновлення статусу замовлення також виконується в транзакції. Для запобігання конфліктам одночасного оновлення використовується оптимістичне блокування: статус змінюється лише тоді, коли поточний статус відповідає очікуваному.