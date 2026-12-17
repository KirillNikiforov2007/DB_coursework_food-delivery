# Схема бази даних — Food Delivery System

## 1. Загальний опис

База даних проєкту Food Delivery System реалізована на PostgreSQL за допомогою Prisma ORM.

Вона призначена для зберігання інформації про клієнтів, їхні адреси, ресторани, меню, страви, кур'єрів, замовлення, оплати та відгуки.

База даних містить 10 основних таблиць:

1. Customer
2. Address
3. Restaurant
4. Category
5. Dish
6. Courier
7. Orders
8. OrderItem
9. Payment
10. RestaurantReview

## 2. Опис таблиць

### 2.1. Customer

**Призначення:** зберігає інформацію про клієнтів сервісу.

| Стовпець | Тип | Обмеження |
|---|---|---|
| CustomerID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| FirstName | VARCHAR(100) | NOT NULL |
| LastName | VARCHAR(100) | NOT NULL |
| Phone | VARCHAR(20) | NOT NULL |
| Email | VARCHAR(255) | NOT NULL, UNIQUE |

### 2.2. Address

**Призначення:** зберігає адреси доставки клієнтів. Один клієнт може мати декілька адрес.

| Стовпець | Тип | Обмеження |
|---|---|---|
| AddressID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| CustomerID | INTEGER | NOT NULL, FOREIGN KEY |
| AddressDetails | TEXT | NOT NULL |

**Зв'язки:** Address пов'язана з Customer через CustomerID.

**Індекс:** індекс за CustomerID.

**Видалення:** при видаленні клієнта його адреси видаляються каскадно.

### 2.3. Restaurant

**Призначення:** зберігає інформацію про ресторани.

| Стовпець | Тип | Обмеження |
|---|---|---|
| RestaurantID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| Name | VARCHAR(150) | NOT NULL |
| CuisineType | VARCHAR(100) | NOT NULL |
| Address | VARCHAR(255) | NOT NULL |
| Phone | VARCHAR(20) | NOT NULL |
| Rating | DECIMAL(3,2) | NULL |

### 2.4. Category

**Призначення:** зберігає категорії меню ресторанів.

| Стовпець | Тип | Обмеження |
|---|---|---|
| CategoryID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| RestaurantID | INTEGER | NOT NULL, FOREIGN KEY |
| Name | VARCHAR(100) | NOT NULL |

**Зв'язки:** кожна категорія належить одному ресторану. Один ресторан може мати багато категорій.

**Обмеження:** UNIQUE (RestaurantID, Name) — назви категорій не можуть повторюватися в межах одного ресторану.

**Індекс:** індекс за RestaurantID.

**Видалення:** видалення ресторану заборонене, якщо він має категорії (RESTRICT).

### 2.5. Dish

**Призначення:** зберігає інформацію про страви в меню ресторанів.

| Стовпець | Тип | Обмеження |
|---|---|---|
| DishID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| CategoryID | INTEGER | NOT NULL, FOREIGN KEY |
| Name | VARCHAR(150) | NOT NULL |
| Description | TEXT | NULL |
| Price | DECIMAL(10,2) | NOT NULL |
| IsAvailable | BOOLEAN | NOT NULL, DEFAULT TRUE |
| ImageURL | VARCHAR(500) | NULL |

**Зв'язки:** кожна страва належить одній категорії. Категорія може містити багато страв.

**Індекс:** індекс за CategoryID.

**Видалення:** видалення категорії заборонене, якщо вона містить страви (RESTRICT).

### 2.6. Courier

**Призначення:** зберігає інформацію про кур'єрів.

| Стовпець | Тип | Обмеження |
|---|---|---|
| CourierID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| FirstName | VARCHAR(100) | NOT NULL |
| LastName | VARCHAR(100) | NOT NULL |
| Phone | VARCHAR(20) | NOT NULL |

### 2.7. Orders

**Призначення:** зберігає інформацію про замовлення клієнтів.

| Стовпець | Тип | Обмеження |
|---|---|---|
| OrderID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| CustomerID | INTEGER | NOT NULL, FOREIGN KEY |
| RestaurantID | INTEGER | NOT NULL, FOREIGN KEY |
| AddressID | INTEGER | NOT NULL, FOREIGN KEY |
| CourierID | INTEGER | NULL, FOREIGN KEY |
| OrderDateTime | TIMESTAMPTZ(3) | NOT NULL, DEFAULT NOW() |
| Status | VARCHAR(30) | NOT NULL, DEFAULT 'Created' |
| TotalAmount | DECIMAL(10,2) | NOT NULL |

**Зв'язки:**
- Кожне замовлення належить одному клієнту.
- Кожне замовлення пов'язане з одним рестораном.
- Кожне замовлення має одну адресу доставки.
- Замовлення може бути призначене одному кур'єру.
- Одне замовлення може містити декілька позицій OrderItem.
- Одне замовлення може мати один запис Payment.

**Індекси:**
- CustomerID, OrderDateTime.
- RestaurantID, Status.
- CourierID, Status.

**Видалення:** видалення клієнта, ресторану та адреси, пов'язаних із замовленням, заборонене (RESTRICT). При видаленні кур'єра його ідентифікатор у замовленні встановлюється в NULL (SET NULL).

### 2.8. OrderItem

**Призначення:** зберігає окремі страви, що входять до замовлення.

| Стовпець | Тип | Обмеження |
|---|---|---|
| OrderItemID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| OrderID | INTEGER | NOT NULL, FOREIGN KEY |
| DishID | INTEGER | NOT NULL, FOREIGN KEY |
| Quantity | INTEGER | NOT NULL |
| UnitPrice | DECIMAL(10,2) | NOT NULL |

**Зв'язки:** таблиця реалізує зв'язок багато-до-багатьох між Orders і Dish.

**Індекси:** індекси за OrderID та DishID.

**Видалення:** при видаленні замовлення його позиції видаляються каскадно (CASCADE). Видалення страви, яка використовується в замовленні, заборонене (RESTRICT).

### 2.9. Payment

**Призначення:** зберігає інформацію про оплату замовлень.

| Стовпець | Тип | Обмеження |
|---|---|---|
| PaymentID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| OrderID | INTEGER | NOT NULL, UNIQUE, FOREIGN KEY |
| Amount | DECIMAL(10,2) | NOT NULL |
| PaymentMethod | VARCHAR(20) | NOT NULL |
| PaymentStatus | VARCHAR(20) | NOT NULL, DEFAULT 'Pending' |
| PaymentDate | TIMESTAMPTZ(3) | NULL |

**Зв'язки:** кожен запис оплати належить одному замовленню. UNIQUE на OrderID забезпечує не більше одного запису оплати для замовлення.

**Видалення:** при видаленні замовлення відповідний запис оплати видаляється каскадно (CASCADE).

### 2.10. RestaurantReview

**Призначення:** зберігає відгуки клієнтів про ресторани.

| Стовпець | Тип | Обмеження |
|---|---|---|
| ReviewID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| CustomerID | INTEGER | NOT NULL, FOREIGN KEY |
| RestaurantID | INTEGER | NOT NULL, FOREIGN KEY |
| Rating | INTEGER | NOT NULL |
| Comment | TEXT | NULL |
| ReviewDate | TIMESTAMP(6) | NOT NULL, DEFAULT NOW() |

**Зв'язки:** кожен відгук належить одному клієнту та одному ресторану. Клієнт і ресторан можуть мати багато відгуків.

**Індекси:** індекси за CustomerID та RestaurantID.

**Видалення:** при видаленні клієнта або ресторану відповідні відгуки видаляються каскадно (CASCADE).

## 3. Зв'язки між таблицями

Основні зв'язки бази даних:

| Батьківська таблиця | Дочірня таблиця | Тип зв'язку |
|---|---|---|
| Customer | Address | 1:N |
| Customer | Orders | 1:N |
| Customer | RestaurantReview | 1:N |
| Restaurant | Category | 1:N |
| Restaurant | Orders | 1:N |
| Restaurant | RestaurantReview | 1:N |
| Category | Dish | 1:N |
| Courier | Orders | 1:N |
| Address | Orders | 1:N |
| Orders | OrderItem | 1:N |
| Dish | OrderItem | 1:N |
| Orders | Payment | 1:0..1 |

Зв'язок багато-до-багатьох між Orders та Dish реалізований через проміжну таблицю OrderItem.

## 4. Обмеження цілісності

У базі даних використовуються:

- PRIMARY KEY — унікальна ідентифікація записів.
- FOREIGN KEY — забезпечення зв'язків між таблицями.
- NOT NULL — заборона відсутніх обов'язкових значень.
- UNIQUE — забезпечення унікальності електронної пошти клієнта та назви категорії в межах ресторану.
- DEFAULT — значення за замовчуванням.
- CHECK — перевірка допустимості значень відповідно до визначених правил.

Для зовнішніх ключів використовуються правила ON DELETE CASCADE, RESTRICT та SET NULL залежно від зв'язку між сутностями.

## 5. Індексація

Для покращення швидкодії запитів створені індекси:

- Address(CustomerID)
- Category(RestaurantID)
- Dish(CategoryID)
- Orders(CustomerID, OrderDateTime)
- Orders(RestaurantID, Status)
- Orders(CourierID, Status)
- OrderItem(OrderID)
- OrderItem(DishID)
- RestaurantReview(CustomerID)
- RestaurantReview(RestaurantID)

Також використовуються унікальні індекси для Email клієнта, пари RestaurantID і Name у Category та OrderID у Payment.

## 6. Нормалізація

Структура бази даних спроєктована з урахуванням вимог третьої нормальної форми (3НФ).

- **Перша нормальна форма (1НФ):** кожне поле містить атомарне значення, повторювані групи даних відсутні.
- **Друга нормальна форма (2НФ):** неключові атрибути повністю залежать від первинного ключа.
- **Третя нормальна форма (3НФ):** відсутні транзитивні залежності неключових атрибутів від первинних ключів.

Винесення адрес, категорій, страв, позицій замовлення, оплат та відгуків в окремі таблиці зменшує дублювання даних і забезпечує цілісність інформації.

## 7. Висновок

Розроблена схема бази даних забезпечує зберігання та обробку інформації сервісу доставки їжі. Використання реляційних зв'язків, обмежень цілісності, індексів і нормалізації створює основу для надійної роботи backend-додатку.