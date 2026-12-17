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

## 2. ER-діаграма

ER-діаграма відображає структуру бази даних, її основні сутності, атрибути та зв'язки між таблицями.

![ER Diagram](ER_Diagram.png)

## 3. Опис таблиць

### 3.1. Customer

**Призначення:** зберігає інформацію про клієнтів сервісу.

| Стовпець | Тип | Обмеження |
|---|---|---|
| CustomerID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| FirstName | VARCHAR(100) | NOT NULL |
| LastName | VARCHAR(100) | NOT NULL |
| Phone | VARCHAR(20) | NOT NULL |
| Email | VARCHAR(255) | NOT NULL, UNIQUE |

### 3.2. Address

**Призначення:** зберігає адреси доставки клієнтів. Один клієнт може мати декілька адрес.

| Стовпець | Тип | Обмеження |
|---|---|---|
| AddressID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| CustomerID | INTEGER | NOT NULL, FOREIGN KEY |
| AddressDetails | TEXT | NOT NULL |

**Зв'язки:** Address пов'язана з Customer через CustomerID.

**Індекс:** індекс за CustomerID.

**Видалення:** при видаленні клієнта його адреси видаляються каскадно (CASCADE).

### 3.3. Restaurant

**Призначення:** зберігає інформацію про ресторани.

| Стовпець | Тип | Обмеження |
|---|---|---|
| RestaurantID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| Name | VARCHAR(150) | NOT NULL |
| CuisineType | VARCHAR(100) | NOT NULL |
| Address | VARCHAR(255) | NOT NULL |
| Phone | VARCHAR(20) | NOT NULL |
| Rating | DECIMAL(3,2) | NULL |

### 3.4. Category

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

### 3.5. Dish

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

### 3.6. Courier

**Призначення:** зберігає інформацію про кур'єрів.

| Стовпець | Тип | Обмеження |
|---|---|---|
| CourierID | INTEGER | PRIMARY KEY, AUTO INCREMENT |
| FirstName | VARCHAR(100) | NOT NULL |
| LastName | VARCHAR(100) | NOT NULL |
| Phone | VARCHAR(20) | NOT NULL |

### 3.7. Orders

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

### 3.8. OrderItem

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

### 3.9. Payment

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

### 3.10. RestaurantReview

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

## 4. Зв'язки між таблицями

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

## 5. Обмеження цілісності

У базі даних використовуються:

- PRIMARY KEY — унікальна ідентифікація записів.
- FOREIGN KEY — забезпечення зв'язків між таблицями.
- NOT NULL — заборона відсутніх обов'язкових значень.
- UNIQUE — забезпечення унікальності електронної пошти клієнта, назви категорії в межах ресторану та OrderID у таблиці Payment.
- DEFAULT — значення за замовчуванням.
- CHECK — перевірка допустимості значень відповідно до визначених правил.

Для зовнішніх ключів використовуються правила ON DELETE CASCADE, RESTRICT та SET NULL залежно від зв'язку між сутностями.

У базі даних реалізовано такі CHECK-обмеження:

- Dish.Price > 0 — ціна страви повинна бути додатною.
- OrderItem.Quantity > 0 — кількість страв повинна бути додатною.
- OrderItem.UnitPrice >= 0 — ціна позиції не може бути від'ємною.
- Orders.Status — дозволені статуси: Created, Preparing, Ready, Deliver

## Рішення щодо дизайну

### Обґрунтування структури схеми

Структуру бази даних побудовано відповідно до предметної області системи доставки їжі. Дані розподілено між окремими таблицями: Customer, Address, Restaurant, Category, Dish, Courier, Orders, OrderItem, Payment та RestaurantReview.

Такий підхід дозволяє уникнути надмірного дублювання даних, забезпечити цілісність зв’язків між сутностями та спростити виконання запитів. Для реалізації зв’язків багато-до-багатьох між замовленнями та стравами використовується проміжна таблиця OrderItem.

### Досягнутий рівень нормалізації

Схема відповідає третій нормальній формі (3НФ):
- **1НФ:** усі поля містять атомарні значення, повторювані групи відсутні.
- **2НФ:** кожен неключовий атрибут повністю залежить від первинного ключа.
- **3НФ:** відсутні транзитивні залежності неключових атрибутів від первинних ключів.

Це зменшує надлишковість даних і ризик аномалій під час вставлення, оновлення та видалення.

### Зроблені компроміси

Під час проєктування було прийнято такі рішення:
- Одне замовлення може містити страви лише одного ресторану. Це спрощує формування замовлень і доставку.
- Для кожного замовлення передбачено один платіж, що відповідає обраній бізнес-логіці системи.
- У таблиці OrderItem зберігається unitPrice — ціна страви на момент замовлення. Це дозволяє зберегти правильну вартість навіть після зміни ціни в меню.
- Кур’єр може бути не призначений одразу, тому відповідний зовнішній ключ допускає NULL.
- Відгуки зберігаються в окремій таблиці RestaurantReview, щоб не змішувати їх із даними ресторанів і клієнтів.

### Стратегія індексування

Індекси створено для прискорення найважливіших операцій пошуку, фільтрації та сортування:
- Індекси за зовнішніми ключами прискорюють з'єднання таблиць.
- Складений індекс за CustomerID та OrderDateTime допомагає швидко отримувати замовлення конкретного клієнта в хронологічному порядку.
- Складений індекс за RestaurantID та Status оптимізує пошук замовлень ресторану за статусом.
- Складений індекс за CourierID та Status допомагає знаходити замовлення кур'єра.
- Унікальні обмеження та індекси забезпечують цілісність даних і запобігають дублюванню.

Індекси обрано з урахуванням очікуваних запитів системи. Вони прискорюють читання даних, хоча можуть дещо збільшувати витрати під час вставлення та оновлення записів.