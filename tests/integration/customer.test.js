import { describe, it, expect, afterAll } from "vitest";
import {
  getAllCustomers,
  getCustomer,
  addCustomer,
  editCustomer,
  removeCustomer
} from "../../src/services/customerService.js";
import { prisma } from "../../src/db.js";

const testEmail = `integration-${Date.now()}@example.com`;

describe("Customer integration tests", () => {
  it("should create, read, update and delete a customer", async () => {
    let customer;

    try {
      customer = await addCustomer({
        firstName: "Integration",
        lastName: "Test",
        phone: "+380991234567",
        email: testEmail
      });

      expect(customer).toBeDefined();
      expect(customer.email).toBe(testEmail);

      const customers = await getAllCustomers();

      expect(
        customers.some((item) => item.customerId === customer.customerId)
      ).toBe(true);

      const foundCustomer = await getCustomer(customer.customerId);

      expect(foundCustomer.email).toBe(testEmail);

      const updatedCustomer = await editCustomer(customer.customerId, {
        firstName: "Updated",
        lastName: "Test",
        phone: "+380991234567",
        email: testEmail
      });

      expect(updatedCustomer.firstName).toBe("Updated");

      await removeCustomer(customer.customerId);

      await expect(
        getCustomer(customer.customerId)
      ).rejects.toMatchObject({
        statusCode: 404
      });
    } finally {
      await prisma.customer.deleteMany({
        where: { email: testEmail }
      });
    }
  });

  it("should reject an invalid customer ID", async () => {
    await expect(getCustomer(-1)).rejects.toMatchObject({
      statusCode: 400
    });
  });

  it("should return an error for a nonexistent customer", async () => {
    await expect(getCustomer(999999999)).rejects.toMatchObject({
      statusCode: 404
    });
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
