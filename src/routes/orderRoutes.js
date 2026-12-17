import { Router } from "express";
import {
  addOrder,
  updateOrderStatus,
  findCustomerOrders
} from "../services/orderService.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const order = await addOrder(req.body ?? {});
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const order = await updateOrderStatus(orderId, req.body ?? {});
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
});

router.get("/customers/:id", async (req, res, next) => {
  try {
    const customerId = Number(req.params.id);
    const orders = await findCustomerOrders(customerId, req.query);
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
});

export default router;