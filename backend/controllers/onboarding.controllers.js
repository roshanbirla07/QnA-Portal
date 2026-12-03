import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import { getOnboarding, saveOnboarding } from "../services/onboarding.service.js";

const getMyOnboarding = asyncHandler(async (req, res) => {
  const data = await getOnboarding(req.user.id);
  return res.status(200).json(new ApiResponse(200, data, "Onboarding fetched"));
});

const updateMyOnboarding = asyncHandler(async (req, res) => {
  const data = await saveOnboarding(req.user.id, req.body);
  return res.status(200).json(new ApiResponse(200, data, "Onboarding saved"));
});

export { getMyOnboarding, updateMyOnboarding };
