import { Router } from "express";
import { getRestaurantMenu } from "../services/restaurantService.js";

const router = Router();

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