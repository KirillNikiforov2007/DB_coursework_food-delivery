import { Router } from "express";
import { addOrder } from "../services/orderService.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const order = await addOrder(req.body ?? {});
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

export default router;