import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { prisma } from "../../src/db.js";

const testEmail = `customer.routes.${Date.now()}@example.com`;

let customerId;

describe("Customer routes integration tests", () => {
  afterAll(async () => {
    await prisma.customer.deleteMany({
      where: { email: testEmail }
    });

    await prisma.$disconnect();
  });

  it("should create a customer", async () => {
    const response = await request(app)
      .post("/api/customers")
      .send({
        firstName: "Route",
        lastName: "Test",
        phone: "+380991234567",
        email: testEmail
      });

    expect(response.status).toBe(201);
    expect(response.body.customerId).toBeDefined();
    expect(response.body.email).toBe(testEmail);

    customerId = response.body.customerId;
  });

  it("should return all customers", async () => {
    const response = await request(app)
      .get("/api/customers");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(
      response.body.some(customer => customer.customerId === customerId)
    ).toBe(true);
  });

  it("should return a customer by ID", async () => {
    const response = await request(app)
      .get(`/api/customers/${customerId}`);

    expect(response.status).toBe(200);
    expect(response.body.customerId).toBe(customerId);
    expect(response.body.email).toBe(testEmail);
  });

  it("should update a customer", async () => {
    const response = await request(app)
      .put(`/api/customers/${customerId}`)
      .send({
        firstName: "Updated",
        lastName: "Customer",
        phone: "+380991112233",
        email: testEmail
      });

    expect(response.status).toBe(200);
    expect(response.body.firstName).toBe("Updated");
    expect(response.body.lastName).toBe("Customer");
  });

  it("should reject an invalid customer ID", async () => {
    const response = await request(app)
      .get("/api/customers/abc");

    expect(response.status).toBe(400);
  });

  it("should return 404 for a nonexistent customer", async () => {
    const response = await request(app)
      .get("/api/customers/999999999");

    expect(response.status).toBe(404);
  });

  it("should delete a customer", async () => {
    const response = await request(app)
      .delete(`/api/customers/${customerId}`);

    expect(response.status).toBe(204);

    const checkResponse = await request(app)
      .get(`/api/customers/${customerId}`);

    expect(checkResponse.status).toBe(404);
  });
});