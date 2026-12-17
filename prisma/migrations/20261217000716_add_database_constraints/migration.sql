ALTER TABLE "Dish"
ADD CONSTRAINT "dish_price_check"
CHECK ("Price" > 0);

ALTER TABLE "OrderItem"
ADD CONSTRAINT "orderitem_quantity_check"
CHECK ("Quantity" > 0);

ALTER TABLE "OrderItem"
ADD CONSTRAINT "orderitem_unitprice_check"
CHECK ("UnitPrice" >= 0);

ALTER TABLE "Orders"
ADD CONSTRAINT "orders_status_check"
CHECK ("Status" IN ('Created', 'Preparing', 'Ready', 'Delivering', 'Delivered', 'Cancelled'));

ALTER TABLE "Orders"
ADD CONSTRAINT "orders_totalamount_check"
CHECK ("TotalAmount" >= 0);

ALTER TABLE "Payment"
ADD CONSTRAINT "payment_amount_check"
CHECK ("Amount" > 0);

ALTER TABLE "Payment"
ADD CONSTRAINT "payment_paymentmethod_check"
CHECK ("PaymentMethod" IN ('Card', 'Cash'));

ALTER TABLE "Payment"
ADD CONSTRAINT "payment_paymentstatus_check"
CHECK ("PaymentStatus" IN ('Pending', 'Paid', 'Failed'));

CREATE UNIQUE INDEX "uniqueorderpercourier"
ON "Orders"("CourierID")
WHERE "CourierID" IS NOT NULL
AND "Status" IN ('Created', 'Preparing', 'Ready', 'Delivering');