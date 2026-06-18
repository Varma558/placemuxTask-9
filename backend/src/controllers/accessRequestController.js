import { success } from "../utils/responseFormat.js";
import { asyncHandler, AppError } from "../utils/errors.js";
import { prisma } from "../config/db.js";

export const requestAccess = asyncHandler(async (req, res) => {
  const { type, organizationName, representativeName, email, phone, website, description, notes } = req.body;

  if (!["COMPANY", "COLLEGE"].includes(type)) {
    throw new AppError("Invalid request type", 400);
  }

  // Check duplicate email in access requests
  const existingReq = await prisma.accessRequest.findUnique({ where: { email } });
  if (existingReq) {
    throw new AppError("A request with this email already exists", 400);
  }

  // Check if email already belongs to a user
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 400);
  }

  const accessRequest = await prisma.accessRequest.create({
    data: {
      type,
      organizationName,
      representativeName,
      email,
      phone,
      website,
      description,
      notes
    }
  });

  return success(res, { message: "Request submitted successfully", id: accessRequest.id }, "Created", 201);
});
