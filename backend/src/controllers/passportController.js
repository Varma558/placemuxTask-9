import { success } from "../utils/responseFormat.js";
import { prisma } from "../config/db.js";
import { asyncHandler } from "../utils/errors.js";

export const passport = asyncHandler(async (req, res) => {
  return success(res, await prisma.skillPassport.findMany({ where: { userId: req.user.id }, orderBy: { skillName: "asc" } }));
});
