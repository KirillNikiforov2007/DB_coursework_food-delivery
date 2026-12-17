import {
  createOrderTransaction,
  updateOrderStatusTransaction,
  getCustomerOrders
} from "../repositories/orderRepository.js";

const validatePositiveId = (value, fieldName) => {
  if (!Number.isInteger(value) || value <= 0) {
    const error = new Error(`${fieldName} must be a positive integer`);
    error.statusCode = 400;
    throw error;
  }
};

const allowedTransitions = {
  Created: ["Preparing", "Cancelled"],
  Preparing: ["Ready"],
  Ready: ["Delivering"],
  Delivering: ["Delivered"],
  Delivered: [],
  Cancelled: []
};

export const addOrder = async (data) => {
  const {
    customerId,
    addressId,
    restaurantId,
    items,
    paymentMethod
  } = data;

  validatePositiveId(customerId, "customerId");
  validatePositiveId(addressId, "addressId");
  validatePositiveId(restaurantId, "restaurantId");

  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error("Order must contain at least one dish");
    error.statusCode = 400;
    throw error;
  }

  const validatedItems = items.map((item) => {
    validatePositiveId(item.dishId, "dishId");
    validatePositiveId(item.quantity, "quantity");

    return {
      dishId: item.dishId,
      quantity: item.quantity
    };
  });

  const dishIds = validatedItems.map((item) => item.dishId);

  if (new Set(dishIds).size !== dishIds.length) {
    const error = new Error("Duplicate dishes are not allowed");
    error.statusCode = 400;
    throw error;
  }

  if (!["Card", "Cash"].includes(paymentMethod)) {
    const error = new Error("Payment method must be Card or Cash");
    error.statusCode = 400;
    throw error;
  }

  return createOrderTransaction({
    customerId,
    addressId,
    restaurantId,
    items: validatedItems,
    paymentMethod
  });
};

export const updateOrderStatus = async (orderId, data) => {
  validatePositiveId(orderId, "orderId");

  const { expectedStatus, newStatus } = data;

  if (
    typeof expectedStatus !== "string" ||
    typeof newStatus !== "string"
  ) {
    const error = new Error("Both statuses must be provided");
    error.statusCode = 400;
    throw error;
  }

  if (
    !allowedTransitions[expectedStatus] ||
    !allowedTransitions[expectedStatus].includes(newStatus)
  ) {
    const error = new Error("This status transition is not allowed");
    error.statusCode = 400;
    throw error;
  }

  return updateOrderStatusTransaction({
    orderId,
    expectedStatus,
    newStatus
  });
};

export const findCustomerOrders = async (customerId, query) => {
  validatePositiveId(customerId, "customerId");

  const limit = Number(query.limit ?? 10);
  const offset = Number(query.offset ?? 0);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    const error = new Error("Limit must be between 1 and 100");
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isInteger(offset) || offset < 0) {
    const error = new Error("Offset must be a non-negative integer");
    error.statusCode = 400;
    throw error;
  }

  return getCustomerOrders({
    customerId,
    limit,
    offset
  });
};