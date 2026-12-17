import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "../../src/db.js";
import {
  getRestaurantMenu,
  getRestaurantAnalytics
} from "../../src/services/restaurantService.js";

async function createTestData() {
  const customer = await prisma.customer.create({
    data: {
      firstName: "Restaurant",
      lastName: "Test",
      phone: "0000000000",
      email: `restaurant${Date.now()}@example.com`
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
      name: `Analytics Restaurant ${Date.now()}`,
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

  const cheapDish = await prisma.dish.create({
    data: {
      categoryId: category.categoryId,
      name: "Cheap Test Dish",
      description: "Test Description",
      price: 100,
      isAvailable: true
    }
  });

  const expensiveDish = await prisma.dish.create({
    data: {
      categoryId: category.categoryId,
      name: "Expensive Test Dish",
      description: "Test Description",
      price: 200,
      isAvailable: true
    }
  });

  const unavailableDish = await prisma.dish.create({
    data: {
      categoryId: category.categoryId,
      name: "Unavailable Test Dish",
      description: "Test Description",
      price: 150,
      isAvailable: false
    }
  });

  return {
    customer,
    address,
    restaurant,
    category,
    cheapDish,
    expensiveDish,
    unavailableDish
  };
}

async function createTestOrder(data) {
  return prisma.orders.create({
    data: {
      customerId: data.customer.customerId,
      addressId: data.address.addressId,
      restaurantId: data.restaurant.restaurantId,
      totalAmount: 400,
      status: "Delivered"
    }
  });
}

async function cleanTestData(data, order) {
  if (order) {
    await prisma.orderItem.deleteMany({
      where: { orderId: order.orderId }
    });

    await prisma.payment.deleteMany({
      where: { orderId: order.orderId }
    });

    await prisma.orders.deleteMany({
      where: { orderId: order.orderId }
    });
  }

  await prisma.dish.deleteMany({
    where: {
      dishId: {
        in: [
          data.cheapDish.dishId,
          data.expensiveDish.dishId,
          data.unavailableDish.dishId
        ]
      }
    }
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

describe("Restaurant integration tests", () => {
  it("should return available restaurant dishes sorted by price", async () => {
    const data = await createTestData();

    try {
      const menu = await getRestaurantMenu(
        data.restaurant.restaurantId,
        {}
      );

      expect(menu).toHaveLength(2);
      expect(menu[0].name).toBe("Cheap Test Dish");
      expect(menu[1].name).toBe("Expensive Test Dish");
      expect(menu.every(dish => dish.isAvailable)).toBe(true);
    } finally {
      await cleanTestData(data);
    }
  });

  it("should support menu pagination", async () => {
    const data = await createTestData();

    try {
      const menu = await getRestaurantMenu(
        data.restaurant.restaurantId,
        {
          limit: 1,
          offset: 1
        }
      );

      expect(menu).toHaveLength(1);
      expect(menu[0].name).toBe("Expensive Test Dish");
    } finally {
      await cleanTestData(data);
    }
  });

  it("should reject an invalid restaurant ID", async () => {
    await expect(
      getRestaurantMenu(0, {})
    ).rejects.toMatchObject({
      statusCode: 400
    });
  });

  it("should reject an invalid menu limit", async () => {
    const data = await createTestData();

    try {
      await expect(
        getRestaurantMenu(data.restaurant.restaurantId, {
          limit: 101
        })
      ).rejects.toMatchObject({
        statusCode: 400
      });
    } finally {
      await cleanTestData(data);
    }
  });

  it("should reject a negative menu offset", async () => {
    const data = await createTestData();

    try {
      await expect(
        getRestaurantMenu(data.restaurant.restaurantId, {
          offset: -1
        })
      ).rejects.toMatchObject({
        statusCode: 400
      });
    } finally {
      await cleanTestData(data);
    }
  });

  it("should return restaurant analytics", async () => {
    const data = await createTestData();
    let order;

    try {
      order = await createTestOrder(data);

      await prisma.orderItem.create({
        data: {
          orderId: order.orderId,
          dishId: data.cheapDish.dishId,
          quantity: 2,
          unitPrice: 100
        }
      });

      const analytics = await getRestaurantAnalytics();

      const result = analytics.find(
        item => Number(item.restaurantId) === data.restaurant.restaurantId
      );

      expect(result).toBeDefined();
      expect(result.restaurantName).toBe(data.restaurant.name);
      expect(Number(result.totalOrders)).toBe(1);
      expect(Number(result.totalDishesSold)).toBe(2);
      expect(Number(result.totalRevenue)).toBe(400);
      expect(Number(result.averageOrderAmount)).toBe(400);
      expect(Number(result.revenueRank)).toBeGreaterThan(0);
    } finally {
      await cleanTestData(data, order);
    }
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});