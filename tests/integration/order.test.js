import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "../../src/db.js";
import { addOrder, updateOrderStatus } from "../../src/services/orderService.js";

async function createTestData() {
  const customer = await prisma.customer.create({
    data: {
      firstName: "Test",
      lastName: "Customer",
      phone: "0000000000",
      email: `test${Date.now()}@example.com`
    }
  });

  const address = await prisma.address.create({
    data: {
      customerId: customer.customerId,
      addressDetails: "Test Address"
    }
  });

  const restaurant = await prisma.restaurant.create({
    data: {
      name: `Test Restaurant ${Date.now()}`,
      cuisineType: "Test",
      address: "Test Restaurant Address",
      phone: "0000000000"
    }
  });

  const category = await prisma.category.create({
    data: {
      restaurantId: restaurant.restaurantId,
      name: "Test Category"
    }
  });

  const dish = await prisma.dish.create({
    data: {
      categoryId: category.categoryId,
      name: "Test Dish",
      description: "Test Description",
      price: 185,
      isAvailable: true
    }
  });

  return { customer, address, restaurant, category, dish };
}

async function cleanTestData(data) {
  const orders = await prisma.orders.findMany({
    where: { customerId: data.customer.customerId },
    select: { orderId: true }
  });

  const orderIds = orders.map(order => order.orderId);

  if (orderIds.length > 0) {
    await prisma.orderItem.deleteMany({
      where: { orderId: { in: orderIds } }
    });

    await prisma.payment.deleteMany({
      where: { orderId: { in: orderIds } }
    });

    await prisma.orders.deleteMany({
      where: { orderId: { in: orderIds } }
    });
  }

  await prisma.dish.deleteMany({
    where: { dishId: data.dish.dishId }
  });

  await prisma.category.deleteMany({
    where: { categoryId: data.category.categoryId }
  });

  await prisma.address.deleteMany({
    where: { addressId: data.address.addressId }
  });

  await prisma.customer.deleteMany({
    where: { customerId: data.customer.customerId }
  });

  await prisma.restaurant.deleteMany({
    where: { restaurantId: data.restaurant.restaurantId }
  });
}

describe("Order integration tests", () => {
  it("should create an order with items and payment", async () => {
    const data = await createTestData();

    try {
      const order = await addOrder({
        customerId: data.customer.customerId,
        addressId: data.address.addressId,
        restaurantId: data.restaurant.restaurantId,
        paymentMethod: "Card",
        items: [
          {
            dishId: data.dish.dishId,
            quantity: 2
          }
        ]
      });

      const savedOrder = await prisma.orders.findUnique({
        where: { orderId: order.orderId },
        include: {
          items: true,
          payment: true
        }
      });

      expect(savedOrder).not.toBeNull();
      expect(savedOrder.items).toHaveLength(1);
      expect(savedOrder.items[0].quantity).toBe(2);
      expect(Number(savedOrder.totalAmount)).toBe(370);
      expect(savedOrder.payment.paymentMethod).toBe("Card");
    } finally {
      await cleanTestData(data);
    }
  });

  it("should rollback order creation when a dish does not exist", async () => {
    const data = await createTestData();

    try {
      const ordersBefore = await prisma.orders.count({
        where: { customerId: data.customer.customerId }
      });

      const itemsBefore = await prisma.orderItem.count();
      const paymentsBefore = await prisma.payment.count();

      await expect(
        addOrder({
          customerId: data.customer.customerId,
          addressId: data.address.addressId,
          restaurantId: data.restaurant.restaurantId,
          paymentMethod: "Card",
          items: [
            {
              dishId: 999999999,
              quantity: 1
            }
          ]
        })
      ).rejects.toMatchObject({
        statusCode: 400
      });

      const ordersAfter = await prisma.orders.count({
        where: { customerId: data.customer.customerId }
      });

      const itemsAfter = await prisma.orderItem.count();
      const paymentsAfter = await prisma.payment.count();

      expect(ordersAfter).toBe(ordersBefore);
      expect(itemsAfter).toBe(itemsBefore);
      expect(paymentsAfter).toBe(paymentsBefore);
    } finally {
      await cleanTestData(data);
    }
  });

  it("should update order status from Created to Preparing", async () => {
    const data = await createTestData();

    try {
      const order = await addOrder({
        customerId: data.customer.customerId,
        addressId: data.address.addressId,
        restaurantId: data.restaurant.restaurantId,
        paymentMethod: "Card",
        items: [
          {
            dishId: data.dish.dishId,
            quantity: 1
          }
        ]
      });

      const updatedOrder = await updateOrderStatus(
        order.orderId,
        {
          expectedStatus: "Created",
          newStatus: "Preparing"
        }
      );

      expect(updatedOrder.status).toBe("Preparing");
    } finally {
      await cleanTestData(data);
    }
  });

  it("should reject an invalid order status transition", async () => {
    const data = await createTestData();

    try {
      const order = await addOrder({
        customerId: data.customer.customerId,
        addressId: data.address.addressId,
        restaurantId: data.restaurant.restaurantId,
        paymentMethod: "Card",
        items: [
          {
            dishId: data.dish.dishId,
            quantity: 1
          }
        ]
      });

      await expect(
        updateOrderStatus(order.orderId, {
          expectedStatus: "Created",
          newStatus: "Delivered"
        })
      ).rejects.toMatchObject({
        statusCode: 400
      });
    } finally {
      await cleanTestData(data);
    }
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});