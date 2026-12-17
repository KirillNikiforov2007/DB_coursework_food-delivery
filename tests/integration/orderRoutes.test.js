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

let customerId;
let addressId;
let restaurantId;
let categoryId;
let dishId;
let orderId;

const testEmail = `order.routes.${Date.now()}@example.com`;

describe("Order routes integration tests", () => {
  beforeAll(async () => {
    const restaurant = await prisma.restaurant.create({
      data: {
        name: "Order Routes Test Restaurant",
        cuisineType: "Test Cuisine",
        address: "Test Restaurant Address",
        phone: "+380991111111"
      }
    });

    restaurantId = restaurant.restaurantId;

    const category = await prisma.category.create({
      data: {
        restaurantId,
        name: "Test Category"
      }
    });

    categoryId = category.categoryId;

    const dish = await prisma.dish.create({
      data: {
        categoryId,
        name: "Test Dish",
        price: 100,
        isAvailable: true
      }
    });

    dishId = dish.dishId;

    const customer = await prisma.customer.create({
      data: {
        firstName: "Order",
        lastName: "Routes Test",
        phone: "+380992222222",
        email: testEmail
      }
    });

    customerId = customer.customerId;

    const address = await prisma.address.create({
      data: {
        customerId,
        addressDetails: "Test Address"
      }
    });

    addressId = address.addressId;
  });

  afterAll(async () => {
    if (orderId) {
      await prisma.orders.deleteMany({
        where: { orderId }
      });
    }

    if (dishId) {
      await prisma.dish.deleteMany({
        where: { dishId }
      });
    }

    if (categoryId) {
      await prisma.category.deleteMany({
        where: { categoryId }
      });
    }

    if (addressId) {
      await prisma.address.deleteMany({
        where: { addressId }
      });
    }

    if (customerId) {
      await prisma.customer.deleteMany({
        where: { customerId }
      });
    }

    if (restaurantId) {
      await prisma.restaurant.deleteMany({
        where: { restaurantId }
      });
    }

    await prisma.$disconnect();
  });

  it("should create an order", async () => {
    const response = await request(app)
      .post("/api/orders")
      .send({
        customerId,
        addressId,
        restaurantId,
        items: [
          {
            dishId,
            quantity: 2
          }
        ],
        paymentMethod: "Card"
      });

    expect(response.status).toBe(201);
    expect(response.body.orderId).toBeDefined();
    expect(response.body.customerId).toBe(customerId);

    orderId = response.body.orderId;
  });

  it("should return customer orders", async () => {
    const response = await request(app)
      .get(`/api/orders/customers/${customerId}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    expect(
      response.body.some(order => order.orderId === orderId)
    ).toBe(true);
  });

  it("should update order status", async () => {
    const response = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .send({
        expectedStatus: "Created",
        newStatus: "Preparing"
      });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("Preparing");
  });

  it("should reject an invalid order ID", async () => {
    const response = await request(app)
      .patch("/api/orders/abc/status")
      .send({
        expectedStatus: "Created",
        newStatus: "Preparing"
      });

    expect(response.status).toBe(400);
  });

  it("should reject an invalid customer ID", async () => {
    const response = await request(app)
      .get("/api/orders/customers/abc");

    expect(response.status).toBe(400);
  });

  it("should return an empty array for a nonexistent customer", async () => {
    const response = await request(app)
      .get("/api/orders/customers/999999999");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("should return 404 for a nonexistent order", async () => {
    const response = await request(app)
      .patch("/api/orders/999999999/status")
      .send({
        expectedStatus: "Created",
        newStatus: "Preparing"
      });

    expect(response.status).toBe(404);
  });
});