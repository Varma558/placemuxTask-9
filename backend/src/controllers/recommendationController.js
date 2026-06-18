import { success } from "../utils/responseFormat.js";
import { buildRecommendations } from "../services/recommendationService.js";
import { asyncHandler } from "../utils/errors.js";

export const recommendations = asyncHandler(async (req, res) => {
  return success(res, await buildRecommendations(req.user.id));
});
