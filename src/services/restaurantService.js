import {
  getRestaurantMenuQuery,
  getRestaurantAnalyticsQuery
} from "../repositories/restaurantRepository.js";

export const getRestaurantMenu = async (restaurantId, query) => {
  if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
    const error = new Error("restaurantId must be a positive integer");
    error.statusCode = 400;
    throw error;
  }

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

  return getRestaurantMenuQuery({
    restaurantId,
    limit,
    offset
  });
};

export const getRestaurantAnalytics = async () => {
  return getRestaurantAnalyticsQuery();
};