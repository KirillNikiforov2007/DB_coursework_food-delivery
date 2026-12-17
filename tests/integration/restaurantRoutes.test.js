import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll
} from "vitest";

import request from "supertest";
import app from "../../src/app.js";
import { prisma } from "../../src/db.js";

let restaurantId;
let categoryId;
let secondCategoryId;
let dishIds = [];

describe("Restaurant routes integration tests", () => {
  beforeAll(async () => {
    const restaurant = await prisma.restaurant.create({
      data: {
        name: "Restaurant Routes Test",
        cuisineType: "Test Cuisine",
        address: "Test Restaurant Address",
        phone: "+380993333333"
      }
    });

    restaurantId = restaurant.restaurantId;

    const category = await prisma.category.create({
      data: {
        restaurantId,
        name: "Test Menu Category"
      }
    });

    categoryId = category.categoryId;

    const secondCategory = await prisma.category.create({
      data: {
        restaurantId,
        name: "Second Test Category"
      }
    });

    secondCategoryId = secondCategory.categoryId;

    const dishes = await prisma.dish.createManyAndReturn({
      data: [
        {
          categoryId,
          name: "Test Dish Cheap",
          price: 100,
          isAvailable: true
        },
        {
          categoryId,
          name: "Test Dish Expensive",
          price: 200,
          isAvailable: true
        },
        {
          categoryId: secondCategoryId,
          name: "Test Dish Unavailable",
          price: 50,
          isAvailable: false
        }
      ]
    });

    dishIds = dishes.map(dish => dish.dishId);
  });

  afterAll(async () => {
    if (dishIds.length > 0) {
      await prisma.dish.deleteMany({
        where: {
          dishId: { in: dishIds }
        }
      });
    }

    if (categoryId) {
      await prisma.category.deleteMany({
        where: { categoryId }
      });
    }

    if (secondCategoryId) {
      await prisma.category.deleteMany({
        where: { categoryId: secondCategoryId }
      });
    }

    if (restaurantId) {
      await prisma.restaurant.deleteMany({
        where: { restaurantId }
      });
    }

    await prisma.$disconnect();
  });

  it("should return restaurant menu sorted by price", async () => {
    const response = await request(app)
      .get(`/api/restaurants/${restaurantId}/menu`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(2);

    expect(Number(response.body[0].price)).toBe(100);
    expect(Number(response.body[1].price)).toBe(200);
  });

  it("should return menu with pagination", async () => {
    const response = await request(app)
      .get(`/api/restaurants/${restaurantId}/menu?limit=1&offset=1`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(Number(response.body[0].price)).toBe(200);
  });

  it("should reject an invalid restaurant ID", async () => {
    const response = await request(app)
      .get("/api/restaurants/abc/menu");

    expect(response.status).toBe(400);
  });

  it("should reject an invalid limit", async () => {
    const response = await request(app)
      .get(`/api/restaurants/${restaurantId}/menu?limit=101`);

    expect(response.status).toBe(400);
  });

  it("should reject a negative offset", async () => {
    const response = await request(app)
      .get(`/api/restaurants/${restaurantId}/menu?offset=-1`);

    expect(response.status).toBe(400);
  });

  it("should return restaurant analytics", async () => {
    const response = await request(app)
      .get("/api/restaurants/analytics");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    if (response.body.length > 0) {
      const restaurant = response.body[0];

      expect(typeof restaurant.totalOrders).toBe("number");
      expect(typeof restaurant.totalDishesSold).toBe("number");
      expect(typeof restaurant.totalRevenue).toBe("number");
      expect(typeof restaurant.averageOrderAmount).toBe("number");
      expect(typeof restaurant.revenueRank).toBe("number");
    }
  });
});