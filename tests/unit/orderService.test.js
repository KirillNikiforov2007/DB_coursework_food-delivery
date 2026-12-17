
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../src/repositories/orderRepository.js", () => ({
  createOrderTransaction: vi.fn(),
  updateOrderStatusTransaction: vi.fn(),
  getCustomerOrders: vi.fn()
}));

import {
  createOrderTransaction,
  updateOrderStatusTransaction,
  getCustomerOrders
} from "../../src/repositories/orderRepository.js";

import {
  addOrder,
  updateOrderStatus,
  findCustomerOrders
} from "../../src/services/orderService.js";

describe("Order service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should create an order with valid data", async () => {
    const order = { orderId: 1, totalAmount: 260 };
    createOrderTransaction.mockResolvedValue(order);

    const result = await addOrder({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [
        { dishId: 1, quantity: 1 },
        { dishId: 2, quantity: 1 }
      ],
      paymentMethod: "Card"
    });

    expect(result).toEqual(order);
    expect(createOrderTransaction).toHaveBeenCalledWith({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [
        { dishId: 1, quantity: 1 },
        { dishId: 2, quantity: 1 }
      ],
      paymentMethod: "Card"
    });
  });

  it("should reject an invalid customer ID", async () => {
    await expect(addOrder({
      customerId: 0,
      addressId: 2,
      restaurantId: 1,
      items: [{ dishId: 1, quantity: 1 }],
      paymentMethod: "Card"
    })).rejects.toMatchObject({
      message: "customerId must be a positive integer",
      statusCode: 400
    });

    expect(createOrderTransaction).not.toHaveBeenCalled();
  });

  it("should reject an empty order", async () => {
    await expect(addOrder({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [],
      paymentMethod: "Card"
    })).rejects.toMatchObject({
      message: "Order must contain at least one dish",
      statusCode: 400
    });
  });

  it("should reject an invalid dish ID", async () => {
    await expect(addOrder({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [{ dishId: 0, quantity: 1 }],
      paymentMethod: "Card"
    })).rejects.toMatchObject({
      message: "dishId must be a positive integer",
      statusCode: 400
    });
  });

  it("should reject an invalid quantity", async () => {
    await expect(addOrder({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [{ dishId: 1, quantity: 0 }],
      paymentMethod: "Card"
    })).rejects.toMatchObject({
      message: "quantity must be a positive integer",
      statusCode: 400
    });
  });

  it("should reject duplicate dishes", async () => {
    await expect(addOrder({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [
        { dishId: 1, quantity: 1 },
        { dishId: 1, quantity: 2 }
      ],
      paymentMethod: "Card"
    })).rejects.toMatchObject({
      message: "Duplicate dishes are not allowed",
      statusCode: 400
    });
  });

  it("should reject an invalid payment method", async () => {
    await expect(addOrder({
      customerId: 4,
      addressId: 2,
      restaurantId: 1,
      items: [{ dishId: 1, quantity: 1 }],
      paymentMethod: "Bitcoin"
    })).rejects.toMatchObject({
      message: "Payment method must be Card or Cash",
      statusCode: 400
    });
  });

  it("should update an order status", async () => {
    const order = { orderId: 1, status: "Preparing" };
    updateOrderStatusTransaction.mockResolvedValue(order);

    const result = await updateOrderStatus(1, {
      expectedStatus: "Created",
      newStatus: "Preparing"
    });

    expect(result).toEqual(order);
    expect(updateOrderStatusTransaction).toHaveBeenCalledWith({
      orderId: 1,
      expectedStatus: "Created",
      newStatus: "Preparing"
    });
  });

  it("should reject an invalid order ID", async () => {
    await expect(updateOrderStatus(0, {
      expectedStatus: "Created",
      newStatus: "Preparing"
    })).rejects.toMatchObject({
      message: "orderId must be a positive integer",
      statusCode: 400
    });

    expect(updateOrderStatusTransaction).not.toHaveBeenCalled();
  });

  it("should reject missing statuses", async () => {
    await expect(updateOrderStatus(1, {
      expectedStatus: "Created"
    })).rejects.toMatchObject({
      message: "Both statuses must be provided",
      statusCode: 400
    });
  });

  it("should reject an invalid status transition", async () => {
    await expect(updateOrderStatus(1, {
      expectedStatus: "Created",
      newStatus: "Delivered"
    })).rejects.toMatchObject({
      message: "This status transition is not allowed",
      statusCode: 400
    });

    expect(updateOrderStatusTransaction).not.toHaveBeenCalled();
  });

  it("should allow order cancellation before preparation", async () => {
    updateOrderStatusTransaction.mockResolvedValue({
      orderId: 1,
      status: "Cancelled"
    });

    const result = await updateOrderStatus(1, {
      expectedStatus: "Created",
      newStatus: "Cancelled"
    });

    expect(result.status).toBe("Cancelled");
  });

  it("should return customer orders with default pagination", async () => {
    const orders = [{ orderId: 1 }];
    getCustomerOrders.mockResolvedValue(orders);

    const result = await findCustomerOrders(4, {});

    expect(result).toEqual(orders);
    expect(getCustomerOrders).toHaveBeenCalledWith({
      customerId: 4,
      limit: 10,
      offset: 0
    });
  });

  it("should use provided pagination values", async () => {
    getCustomerOrders.mockResolvedValue([]);

    await findCustomerOrders(4, {
      limit: "5",
      offset: "10"
    });

    expect(getCustomerOrders).toHaveBeenCalledWith({
      customerId: 4,
      limit: 5,
      offset: 10
    });
  });

  it("should reject a limit outside the allowed range", async () => {
    await expect(findCustomerOrders(4, {
      limit: "101",
      offset: "0"
    })).rejects.toMatchObject({
      message: "Limit must be between 1 and 100",
      statusCode: 400
    });
  });

  it("should reject a negative offset", async () => {
    await expect(findCustomerOrders(4, {
      limit: "10",
      offset: "-1"
    })).rejects.toMatchObject({
      message: "Offset must be a non-negative integer",
      statusCode: 400
    });
  });
});