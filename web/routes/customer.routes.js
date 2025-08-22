import { getCustomerDetail } from "../controller/customer.controller.js";
import express from "express";
const router = express.Router();

router.get("/getCustomers",getCustomerDetail);


export default router