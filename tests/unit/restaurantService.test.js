
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../src/repositories/restaurantRepository.js", () => ({
  getRestaurantMenuQuery: vi.fn(),
  getRestaurantAnalyticsQuery: vi.fn()
}));

import {
  getRestaurantMenuQuery,
  getRestaurantAnalyticsQuery
} from "../../src/repositories/restaurantRepository.js";

import {
  getRestaurantMenu,
  getRestaurantAnalytics
} from "../../src/services/restaurantService.js";

describe("Restaurant service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return restaurant menu with default pagination", async () => {
    const menu = [{ dishId: 1, name: "Gotham Burger" }];
    getRestaurantMenuQuery.mockResolvedValue(menu);

    const result = await getRestaurantMenu(1, {});

    expect(result).toEqual(menu);
    expect(getRestaurantMenuQuery).toHaveBeenCalledWith({
      restaurantId: 1,
      limit: 10,
      offset: 0
    });
  });

  it("should use provided pagination values", async () => {
    getRestaurantMenuQuery.mockResolvedValue([]);

    await getRestaurantMenu(1, {
      limit: "5",
      offset: "10"
    });

    expect(getRestaurantMenuQuery).toHaveBeenCalledWith({
      restaurantId: 1,
      limit: 5,
      offset: 10
    });
  });

  it("should reject an invalid restaurant ID", async () => {
    await expect(getRestaurantMenu(0, {})).rejects.toMatchObject({
      message: "restaurantId must be a positive integer",
      statusCode: 400
    });

    expect(getRestaurantMenuQuery).not.toHaveBeenCalled();
  });

  it("should reject a limit outside the allowed range", async () => {
    await expect(getRestaurantMenu(1, {
      limit: "101",
      offset: "0"
    })).rejects.toMatchObject({
      message: "Limit must be between 1 and 100",
      statusCode: 400
    });
  });

  it("should reject a zero limit", async () => {
    await expect(getRestaurantMenu(1, {
      limit: "0",
      offset: "0"
    })).rejects.toMatchObject({
      message: "Limit must be between 1 and 100",
      statusCode: 400
    });
  });

  it("should reject a negative offset", async () => {
    await expect(getRestaurantMenu(1, {
      limit: "10",
      offset: "-1"
    })).rejects.toMatchObject({
      message: "Offset must be a non-negative integer",
      statusCode: 400
    });
  });

  it("should return restaurant analytics", async () => {
    const analytics = [{ restaurantId: 1, totalOrders: 1 }];
    getRestaurantAnalyticsQuery.mockResolvedValue(analytics);

    const result = await getRestaurantAnalytics();

    expect(result).toEqual(analytics);
    expect(getRestaurantAnalyticsQuery).toHaveBeenCalledOnce();
  });
});