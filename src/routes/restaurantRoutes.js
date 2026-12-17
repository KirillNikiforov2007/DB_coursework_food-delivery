
import { Router } from "express";
import {
  getRestaurantMenu,
  getRestaurantAnalytics
} from "../services/restaurantService.js";

const router = Router();

router.get("/analytics", async (req, res, next) => {
  try {
    const analytics = await getRestaurantAnalytics();

    const formattedAnalytics = analytics.map((row) => ({
      ...row,
      totalOrders: Number(row.totalOrders),
      totalDishesSold: Number(row.totalDishesSold),
      totalRevenue: Number(row.totalRevenue),
      averageOrderAmount: Number(row.averageOrderAmount),
      revenueRank: Number(row.revenueRank)
    }));

    res.status(200).json(formattedAnalytics);
  } catch (error) {
    next(error);
  }
});

router.get("/:id/menu", async (req, res, next) => {
  try {
    const restaurantId = Number(req.params.id);
    const menu = await getRestaurantMenu(restaurantId, req.query);
    res.status(200).json(menu);
  } catch (error) {
    next(error);
  }
});

export default router;
