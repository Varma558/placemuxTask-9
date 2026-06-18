import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";
import { signAccessToken, signRefreshToken } from "../utils/tokens.js";
import { trackEvent } from "./analyticsService.js";
import { sendOtpEmail, sendResetOtpEmail } from "./emailService.js";

const publicUser = (user, avatarUrl = null) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
  mustChangePassword: user.mustChangePassword,
  avatarUrl
});

const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await prisma.user.update({ where: { id: user.id }, data: { refreshTokenHash } });
  return { accessToken, refreshToken };
};

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

export const register = async ({ name, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError("Email is already registered", 409);

  const hashed = await bcrypt.hash(password, 12);
  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  const user = await prisma.user.create({
    data: { name, email, password: hashed, isVerified: false, otp, otpExpiry }
  });
  await prisma.studentProfile.create({ data: { userId: user.id, profileCompletion: 10 } });

  await sendOtpEmail(email, name, otp);
  await trackEvent({ userId: user.id, eventName: "REGISTER" });

  return { message: "Registration successful. Please verify your email with the OTP sent to your inbox.", email };
};

export const verifyOtp = async ({ email, otp }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isDeleted) throw new AppError("User not found", 404);
  if (user.isVerified) throw new AppError("Email is already verified", 400);
  if (!user.otp || user.otp !== otp) throw new AppError("Invalid OTP", 400);
  if (!user.otpExpiry || new Date() > user.otpExpiry) throw new AppError("OTP has expired. Please request a new one.", 400);

  const verified = await prisma.user.update({
    where: { email },
    data: { isVerified: true, otp: null, otpExpiry: null },
    include: { profile: { select: { avatarUrl: true } } }
  });

  const tokens = await issueTokens(verified);
  await trackEvent({ userId: verified.id, eventName: "EMAIL_VERIFIED" });
  
  if (email && otp) {
    const { ipAddress, userAgent } = arguments[0];
    await prisma.userSession.create({
      data: {
        userId: verified.id,
        ipAddress,
        userAgent
      }
    });
  }

  return { user: publicUser(verified, verified.profile?.avatarUrl), ...tokens };
};

export const resendOtp = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isDeleted) throw new AppError("User not found", 404);
  if (user.isVerified) throw new AppError("Email is already verified", 400);

  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.user.update({ where: { email }, data: { otp, otpExpiry } });
  await sendOtpEmail(email, user.name, otp);

  return { message: "A new OTP has been sent to your email." };
};

export const login = async ({ email, password, ipAddress, userAgent }) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: { select: { avatarUrl: true } } }
  });
  if (!user || user.isDeleted || !(await bcrypt.compare(password, user.password))) {
    throw new AppError("Invalid email or password", 401);
  }
  if (!user.isVerified) {
    throw new AppError("Please verify your email before logging in.", 403);
  }
  const tokens = await issueTokens(user);
  await trackEvent({ userId: user.id, eventName: "LOGIN" });
  
  await prisma.userSession.create({
    data: {
      userId: user.id,
      ipAddress,
      userAgent
    }
  });

  return { user: publicUser(user, user.profile?.avatarUrl), ...tokens };
};

export const refresh = async (refreshToken) => {
  if (!refreshToken) throw new AppError("Missing refresh token", 401);
  const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
  const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
  if (!user || user.isDeleted || !user.refreshTokenHash || !(await bcrypt.compare(refreshToken, user.refreshTokenHash))) {
    throw new AppError("Invalid refresh token", 401);
  }
  return issueTokens(user);
};

export const logout = async (userId) => {
  await prisma.user.update({ where: { id: userId }, data: { refreshTokenHash: null } });
  
  await prisma.userSession.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false, logoutAt: new Date() }
  });
};

export const forgotPassword = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isDeleted) throw new AppError("No account found with this email", 404);
  const resetOtp = generateOtp();
  const resetOtpExpiry = new Date(Date.now() + 5 * 60 * 1000);
  await prisma.user.update({ where: { email }, data: { resetOtp, resetOtpExpiry } });
  await sendResetOtpEmail(email, user.name, resetOtp);
  return { message: "Password reset OTP has been sent to your email." };
};

export const verifyResetOtp = async ({ email, otp }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isDeleted) throw new AppError("No account found with this email", 404);
  if (!user.resetOtp || user.resetOtp !== otp) throw new AppError("Invalid reset OTP", 400);
  if (!user.resetOtpExpiry || new Date() > user.resetOtpExpiry) throw new AppError("Reset OTP has expired. Please request a new one.", 400);
  return { message: "OTP verified. You may now set a new password.", email };
};

export const validatePasswordStrength = (password) => {
  const minLength = 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  if (password.length < minLength || !hasUpper || !hasLower || !hasNumber || !hasSpecial) {
    throw new AppError("Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character.", 400);
  }
};

export const resetPassword = async ({ email, otp, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.isDeleted) throw new AppError("No account found with this email", 404);
  if (!user.resetOtp || user.resetOtp !== otp) throw new AppError("Invalid reset OTP", 400);
  if (!user.resetOtpExpiry || new Date() > user.resetOtpExpiry) throw new AppError("Reset OTP has expired. Please request a new one.", 400);
  
  validatePasswordStrength(password);
  
  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.update({ where: { email }, data: { password: hashed, resetOtp: null, resetOtpExpiry: null } });
  await trackEvent({ userId: user.id, eventName: "PASSWORD_RESET" });
  return { message: "Password has been reset successfully. You may now log in." };
};

export const forceChangePassword = async (userId, newPassword) => {
  validatePasswordStrength(newPassword);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.isDeleted) throw new AppError("User not found", 404);
  if (!user.mustChangePassword) throw new AppError("Password change not required", 400);

  const bcrypt = await import("bcryptjs");
  const hashedPassword = await bcrypt.default.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword, mustChangePassword: false }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId,
    action: "PASSWORD_CHANGED_FIRST_LOGIN",
    target: `User: ${userId}`
  });

  return { message: "Password updated successfully. You may now access your dashboard." };
};
