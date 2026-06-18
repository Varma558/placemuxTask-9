import { success } from "../utils/responseFormat.js";
import { prisma } from "../config/db.js";
import * as authService from "../services/authService.js";
import { asyncHandler } from "../utils/errors.js";
import { env } from "../config/env.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export const register = asyncHandler(async (req, res) => {
  return success(res, await authService.register(req.body), "Created", 201);
});

export const login = asyncHandler(async (req, res) => {
  const ipAddress = req.ip || req.socket?.remoteAddress;
  const userAgent = req.headers["user-agent"];
  const { user, accessToken, refreshToken } = await authService.login({ ...req.body, ipAddress, userAgent });
  res.cookie("placemux_access_token", accessToken, cookieOptions);
  res.cookie("placemux_refresh_token", refreshToken, cookieOptions);
  return success(res, { user, accessToken, refreshToken });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const ipAddress = req.ip || req.socket?.remoteAddress;
  const userAgent = req.headers["user-agent"];
  const { user, accessToken, refreshToken } = await authService.verifyOtp({ ...req.body, ipAddress, userAgent });
  res.cookie("placemux_access_token", accessToken, cookieOptions);
  res.cookie("placemux_refresh_token", refreshToken, cookieOptions);
  return success(res, { user, accessToken, refreshToken });
});

export const resendOtp = asyncHandler(async (req, res) => {
  return success(res, await authService.resendOtp(req.body));
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.placemux_refresh_token;
  const { accessToken, refreshToken } = await authService.refresh(incomingRefreshToken);
  res.cookie("placemux_access_token", accessToken, cookieOptions);
  res.cookie("placemux_refresh_token", refreshToken, cookieOptions);
  return success(res, { message: "Tokens refreshed" });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.id);
  res.clearCookie("placemux_access_token", { path: "/" });
  res.clearCookie("placemux_refresh_token", { path: "/api/auth/refresh" });
  return success(res, { message: "Logged out successfully" });
});

export const forceChangePassword = asyncHandler(async (req, res) => {
  return success(res, await authService.forceChangePassword(req.user.id, req.body.newPassword));
});

export const me = asyncHandler(async (req, res) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: req.user.id },
    select: { avatarUrl: true }
  });
  return success(res, {
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    isVerified: req.user.isVerified,
    createdAt: req.user.createdAt,
    avatarUrl: profile?.avatarUrl || null
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  return success(res, await authService.forgotPassword(req.body));
});

export const verifyResetOtp = asyncHandler(async (req, res) => {
  return success(res, await authService.verifyResetOtp(req.body));
});

export const resetPassword = asyncHandler(async (req, res) => {
  return success(res, await authService.resetPassword(req.body));
});
