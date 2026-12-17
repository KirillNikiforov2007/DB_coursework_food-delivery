import { Router } from "express";

import {
  getAllCustomers,
  getCustomer,
  addCustomer,
  editCustomer,
  removeCustomer
} from "../services/customerService.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const customers = await getAllCustomers();
    res.status(200).json(customers);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const customer = await getCustomer(req.params.id);
    res.status(200).json(customer);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const customer = await addCustomer(req.body ?? {});
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const customer = await editCustomer(req.params.id, req.body ?? {});
    res.status(200).json(customer);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await removeCustomer(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;