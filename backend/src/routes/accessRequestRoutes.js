import { Router } from "express";
import { requestAccess } from "../controllers/accessRequestController.js";

export const accessRequestRoutes = Router();

accessRequestRoutes.post("/company", (req, res, next) => {
  req.body.type = "COMPANY";
  next();
}, requestAccess);

accessRequestRoutes.post("/college", (req, res, next) => {
  req.body.type = "COLLEGE";
  next();
}, requestAccess);
