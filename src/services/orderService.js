import { createOrderTransaction } from "../repositories/orderRepository.js";

const validatePositiveId = (value, fieldName) => {
  if (!Number.isInteger(value) || value <= 0) {
    const error = new Error(`${fieldName} must be a positive integer`);
    error.statusCode = 400;
    throw error;
  }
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