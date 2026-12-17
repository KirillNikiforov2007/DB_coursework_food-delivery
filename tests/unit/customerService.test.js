
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../src/repositories/customerRepository.js", () => ({
  findAllCustomers: vi.fn(),
  findCustomerById: vi.fn(),
  createCustomer: vi.fn(),
  updateCustomer: vi.fn(),
  deleteCustomer: vi.fn()
}));

import {
  findAllCustomers,
  findCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
} from "../../src/repositories/customerRepository.js";

import {
  getAllCustomers,
  getCustomer,
  addCustomer,
  editCustomer,
  removeCustomer
} from "../../src/services/customerService.js";

describe("Customer service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return all customers", async () => {
    const customers = [{ customerId: 1, firstName: "Bruce" }];
    findAllCustomers.mockResolvedValue(customers);

    const result = await getAllCustomers();

    expect(result).toEqual(customers);
    expect(findAllCustomers).toHaveBeenCalledOnce();
  });

  it("should return a customer by ID", async () => {
    const customer = { customerId: 1, firstName: "Bruce" };
    findCustomerById.mockResolvedValue(customer);

    const result = await getCustomer("1");

    expect(result).toEqual(customer);
    expect(findCustomerById).toHaveBeenCalledWith(1);
  });

  it("should reject an invalid customer ID", async () => {
    await expect(getCustomer(0)).rejects.toMatchObject({
      message: "Invalid customer ID",
      statusCode: 400
    });

    expect(findCustomerById).not.toHaveBeenCalled();
  });

  it("should return an error when customer is not found", async () => {
    findCustomerById.mockResolvedValue(null);

    await expect(getCustomer(999)).rejects.toMatchObject({
      message: "Customer not found",
      statusCode: 404
    });
  });

  it("should create a customer with trimmed data", async () => {
    const customer = { customerId: 1, firstName: "Bruce" };
    createCustomer.mockResolvedValue(customer);

    const result = await addCustomer({
      firstName: " Bruce ",
      lastName: " Wayne ",
      phone: " +380501234567 ",
      email: " bruce@example.com "
    });

    expect(result).toEqual(customer);
    expect(createCustomer).toHaveBeenCalledWith({
      firstName: "Bruce",
      lastName: "Wayne",
      phone: "+380501234567",
      email: "bruce@example.com"
    });
  });

  it("should reject empty customer fields", async () => {
    await expect(addCustomer({
      firstName: "",
      lastName: "Wayne",
      phone: "+380501234567",
      email: "bruce@example.com"
    })).rejects.toMatchObject({
      message: "All customer fields are required",
      statusCode: 400
    });

    expect(createCustomer).not.toHaveBeenCalled();
  });

  it("should reject an invalid email", async () => {
    await expect(addCustomer({
      firstName: "Bruce",
      lastName: "Wayne",
      phone: "+380501234567",
      email: "invalid-email"
    })).rejects.toMatchObject({
      message: "Invalid email address",
      statusCode: 400
    });

    expect(createCustomer).not.toHaveBeenCalled();
  });

  it("should update an existing customer", async () => {
    const customer = { customerId: 1, firstName: "Bruce" };
    findCustomerById.mockResolvedValue(customer);
    updateCustomer.mockResolvedValue({
      customerId: 1,
      firstName: "Batman"
    });

    const result = await editCustomer(1, {
      firstName: "Batman",
      lastName: "Wayne",
      phone: "+380501234567",
      email: "batman@example.com"
    });

    expect(result.firstName).toBe("Batman");
    expect(updateCustomer).toHaveBeenCalledWith(1, {
      firstName: "Batman",
      lastName: "Wayne",
      phone: "+380501234567",
      email: "batman@example.com"
    });
  });

  it("should not update a customer that does not exist", async () => {
    findCustomerById.mockResolvedValue(null);

    await expect(editCustomer(999, {
      firstName: "Bruce",
      lastName: "Wayne",
      phone: "+380501234567",
      email: "bruce@example.com"
    })).rejects.toMatchObject({
      message: "Customer not found",
      statusCode: 404
    });

    expect(updateCustomer).not.toHaveBeenCalled();
  });

  it("should delete an existing customer", async () => {
    const customer = { customerId: 1, firstName: "Bruce" };
    findCustomerById.mockResolvedValue(customer);
    deleteCustomer.mockResolvedValue(customer);

    const result = await removeCustomer(1);

    expect(result).toEqual(customer);
    expect(deleteCustomer).toHaveBeenCalledWith(1);
  });

  it("should not delete a customer that does not exist", async () => {
    findCustomerById.mockResolvedValue(null);

    await expect(removeCustomer(999)).rejects.toMatchObject({
      message: "Customer not found",
      statusCode: 404
    });

    expect(deleteCustomer).not.toHaveBeenCalled();
  });
});