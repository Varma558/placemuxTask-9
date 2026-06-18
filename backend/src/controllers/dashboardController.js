import { success } from "../utils/responseFormat.js";
import { getDashboard } from "../services/dashboardService.js";
import { asyncHandler } from "../utils/errors.js";

export const dashboard = asyncHandler(async (req, res) => {
  return success(res, await getDashboard(req.user.id));
});
