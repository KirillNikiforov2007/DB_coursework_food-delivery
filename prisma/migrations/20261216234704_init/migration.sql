-- CreateTable
CREATE TABLE "Customer" (
    "CustomerID" SERIAL NOT NULL,
    "FirstName" VARCHAR(100) NOT NULL,
    "LastName" VARCHAR(100) NOT NULL,
    "Phone" VARCHAR(20) NOT NULL,
    "Email" VARCHAR(255) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("CustomerID")
);

-- CreateTable
CREATE TABLE "Address" (
    "AddressID" SERIAL NOT NULL,
    "CustomerID" INTEGER NOT NULL,
    "AddressDetails" TEXT NOT NULL,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("AddressID")
);

-- CreateTable
CREATE TABLE "Restaurant" (
    "RestaurantID" SERIAL NOT NULL,
    "Name" VARCHAR(150) NOT NULL,
    "CuisineType" VARCHAR(100) NOT NULL,
    "Address" VARCHAR(255) NOT NULL,
    "Phone" VARCHAR(20) NOT NULL,
    "Rating" DECIMAL(3,2),

    CONSTRAINT "Restaurant_pkey" PRIMARY KEY ("RestaurantID")
);

-- CreateTable
CREATE TABLE "Category" (
    "CategoryID" SERIAL NOT NULL,
    "RestaurantID" INTEGER NOT NULL,
    "Name" VARCHAR(100) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("CategoryID")
);

-- CreateTable
CREATE TABLE "Dish" (
    "DishID" SERIAL NOT NULL,
    "CategoryID" INTEGER NOT NULL,
    "Name" VARCHAR(150) NOT NULL,
    "Description" TEXT,
    "Price" DECIMAL(10,2) NOT NULL,
    "IsAvailable" BOOLEAN NOT NULL DEFAULT true,
    "ImageURL" VARCHAR(500),

    CONSTRAINT "Dish_pkey" PRIMARY KEY ("DishID")
);

-- CreateTable
CREATE TABLE "Courier" (
    "CourierID" SERIAL NOT NULL,
    "FirstName" VARCHAR(100) NOT NULL,
    "LastName" VARCHAR(100) NOT NULL,
    "Phone" VARCHAR(20) NOT NULL,

    CONSTRAINT "Courier_pkey" PRIMARY KEY ("CourierID")
);

-- CreateTable
CREATE TABLE "Orders" (
    "OrderID" SERIAL NOT NULL,
    "CustomerID" INTEGER NOT NULL,
    "RestaurantID" INTEGER NOT NULL,
    "AddressID" INTEGER NOT NULL,
    "CourierID" INTEGER,
    "OrderDateTime" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "Status" VARCHAR(30) NOT NULL DEFAULT 'Created',
    "TotalAmount" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "Orders_pkey" PRIMARY KEY ("OrderID")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "OrderItemID" SERIAL NOT NULL,
    "OrderID" INTEGER NOT NULL,
    "DishID" INTEGER NOT NULL,
    "Quantity" INTEGER NOT NULL,
    "UnitPrice" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("OrderItemID")
);

-- CreateTable
CREATE TABLE "Payment" (
    "PaymentID" SERIAL NOT NULL,
    "OrderID" INTEGER NOT NULL,
    "Amount" DECIMAL(10,2) NOT NULL,
    "PaymentMethod" VARCHAR(20) NOT NULL,
    "PaymentStatus" VARCHAR(20) NOT NULL DEFAULT 'Pending',
    "PaymentDate" TIMESTAMPTZ(3),

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("PaymentID")
);

-- CreateIndex
CREATE UNIQUE INDEX "Customer_Email_key" ON "Customer"("Email");

-- CreateIndex
CREATE INDEX "Address_CustomerID_idx" ON "Address"("CustomerID");

-- CreateIndex
CREATE INDEX "Category_RestaurantID_idx" ON "Category"("RestaurantID");

-- CreateIndex
CREATE UNIQUE INDEX "Category_RestaurantID_Name_key" ON "Category"("RestaurantID", "Name");

-- CreateIndex
CREATE INDEX "Dish_CategoryID_idx" ON "Dish"("CategoryID");

-- CreateIndex
CREATE INDEX "Orders_CustomerID_OrderDateTime_idx" ON "Orders"("CustomerID", "OrderDateTime");

-- CreateIndex
CREATE INDEX "Orders_RestaurantID_Status_idx" ON "Orders"("RestaurantID", "Status");

-- CreateIndex
CREATE INDEX "Orders_CourierID_Status_idx" ON "Orders"("CourierID", "Status");

-- CreateIndex
CREATE INDEX "OrderItem_OrderID_idx" ON "OrderItem"("OrderID");

-- CreateIndex
CREATE INDEX "OrderItem_DishID_idx" ON "OrderItem"("DishID");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_OrderID_key" ON "Payment"("OrderID");

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_CustomerID_fkey" FOREIGN KEY ("CustomerID") REFERENCES "Customer"("CustomerID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_RestaurantID_fkey" FOREIGN KEY ("RestaurantID") REFERENCES "Restaurant"("RestaurantID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dish" ADD CONSTRAINT "Dish_CategoryID_fkey" FOREIGN KEY ("CategoryID") REFERENCES "Category"("CategoryID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Orders" ADD CONSTRAINT "Orders_CustomerID_fkey" FOREIGN KEY ("CustomerID") REFERENCES "Customer"("CustomerID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Orders" ADD CONSTRAINT "Orders_RestaurantID_fkey" FOREIGN KEY ("RestaurantID") REFERENCES "Restaurant"("RestaurantID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Orders" ADD CONSTRAINT "Orders_AddressID_fkey" FOREIGN KEY ("AddressID") REFERENCES "Address"("AddressID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Orders" ADD CONSTRAINT "Orders_CourierID_fkey" FOREIGN KEY ("CourierID") REFERENCES "Courier"("CourierID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_OrderID_fkey" FOREIGN KEY ("OrderID") REFERENCES "Orders"("OrderID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_DishID_fkey" FOREIGN KEY ("DishID") REFERENCES "Dish"("DishID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_OrderID_fkey" FOREIGN KEY ("OrderID") REFERENCES "Orders"("OrderID") ON DELETE CASCADE ON UPDATE CASCADE;
