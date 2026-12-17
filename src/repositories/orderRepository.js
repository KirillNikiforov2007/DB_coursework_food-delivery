import { prisma } from "../db.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const createOrderTransaction = async (data) => {
  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({
      where: { customerId: data.customerId }
    });

    if (!customer) {
      throw createError("Customer not found", 404);
    }

    const address = await tx.address.findFirst({
      where: {
        addressId: data.addressId,
        customerId: data.customerId
      }
    });

    if (!address) {
      throw createError("Address not found for this customer", 400);
    }

    const restaurant = await tx.restaurant.findUnique({
      where: { restaurantId: data.restaurantId }
    });

    if (!restaurant) {
      throw createError("Restaurant not found", 404);
    }

    const dishes = await tx.dish.findMany({
      where: {
        dishId: { in: data.items.map((item) => item.dishId) },
        isAvailable: true
      },
      include: {
        category: {
          select: {
            restaurantId: true
          }
        }
      }
    });

    if (dishes.length !== data.items.length) {
      throw createError(
        "One or more dishes do not exist or are unavailable",
        400
      );
    }

    if (dishes.some((dish) => dish.category.restaurantId !== data.restaurantId)) {
      throw createError(
        "All dishes must belong to the selected restaurant",
        400
      );
    }

    const dishesById = new Map(
      dishes.map((dish) => [dish.dishId, dish])
    );

    let totalCents = 0;

    const orderItems = data.items.map((item) => {
      const dish = dishesById.get(item.dishId);
      const priceCents = Math.round(Number(dish.price) * 100);

      totalCents += priceCents * item.quantity;

      return {
        dishId: dish.dishId,
        quantity: item.quantity,
        unitPrice: dish.price
      };
    });

    const totalAmount = totalCents / 100;

    return tx.orders.create({
      data: {
        customerId: data.customerId,
        restaurantId: data.restaurantId,
        addressId: data.addressId,
        totalAmount,
        items: {
          create: orderItems
        },
        payment: {
          create: {
            amount: totalAmount,
            paymentMethod: data.paymentMethod
          }
        }
      },
      include: {
        items: {
          include: {
            dish: true
          }
        },
        payment: true,
        customer: true,
        restaurant: true,
        address: true
      }
    });
  });
};

export const updateOrderStatusTransaction = async ({
  orderId,
  expectedStatus,
  newStatus
}) => {
  return prisma.$transaction(async (tx) => {
    const result = await tx.orders.updateMany({
      where: {
        orderId,
        status: expectedStatus
      },
      data: {
        status: newStatus
      }
    });

    if (result.count === 0) {
      const order = await tx.orders.findUnique({
        where: { orderId }
      });

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      const error = new Error(
        "Order status has changed. Please refresh and try again."
      );
      error.statusCode = 409;
      throw error;
    }

    return tx.orders.findUnique({
      where: { orderId },
      include: {
        items: {
          include: {
            dish: true
          }
        },
        payment: true,
        customer: true,
        restaurant: true,
        address: true
      }
    });
  });
};

export const getCustomerOrders = async ({
  customerId,
  limit,
  offset
}) => {
  return prisma.orders.findMany({
    where: {
      customerId
    },
    include: {
      restaurant: {
        select: {
          restaurantId: true,
          name: true,
          cuisineType: true
        }
      },
      payment: true
    },
    orderBy: {
      orderDateTime: "desc"
    },
    take: limit,
    skip: offset
  });
};