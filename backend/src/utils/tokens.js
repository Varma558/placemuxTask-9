import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn
  });

export const signRefreshToken = (user) =>
  jwt.sign({ sub: user.id }, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn });
