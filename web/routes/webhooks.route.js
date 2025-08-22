import express from "express";
const router = express.Router();
import { createOrderWebhook } from "../controller/webhooks.controller.js";
router.post("/orders-create",createOrderWebhook);


export default router
