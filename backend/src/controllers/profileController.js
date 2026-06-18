import { success } from "../utils/responseFormat.js";
import fs from "fs";
import path from "path";
import * as profileService from "../services/profileService.js";
import { cloudinary } from "../config/cloudinary.js";
import { trackEvent } from "../services/analyticsService.js";
import { asyncHandler } from "../utils/errors.js";

// Ensure local uploads directory exists
const UPLOADS_DIR = "uploads";
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const saveLocally = (buffer, filename, folder) => {
  const dir = path.join(UPLOADS_DIR, folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const filepath = path.join(dir, filename);
  fs.writeFileSync(filepath, buffer);
  return `/${UPLOADS_DIR}/${folder}/${filename}`;
};

const uploadToCloudinaryOrLocal = async (buffer, mimetype, folder, filename) => {
  if (process.env.CLOUDINARY_CLOUD_NAME) {
    const dataUri = `data:${mimetype};base64,${buffer.toString("base64")}`;
    const upload = await cloudinary.uploader.upload(dataUri, { folder: `placemux/${folder}`, resource_type: "auto" });
    return upload.secure_url;
  }
  return saveLocally(buffer, filename, folder);
};

export const getProfile = asyncHandler(async (req, res) => {
  return success(res, await profileService.getProfile(req.user.id));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.upsertProfile(req.user.id, req.body);
  await trackEvent({ userId: req.user.id, eventName: "PROFILE_CREATED", metadata: { completion: profile.profileCompletion } });
  return success(res, profile);
});

export const uploadResume = asyncHandler(async (req, res) => {
  let resumeUrl = req.body.resumeUrl;
  if (req.file?.buffer) {
    const filename = `resume_${req.user.id}_${Date.now()}.pdf`;
    resumeUrl = await uploadToCloudinaryOrLocal(req.file.buffer, req.file.mimetype, "resumes", filename);
  }
  const profile = await profileService.updateResume(req.user.id, resumeUrl);
  return success(res, profile);
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  let avatarUrl = req.body.avatarUrl;
  if (req.file?.buffer) {
    const ext = req.file.mimetype.split("/")[1] || "jpg";
    const filename = `avatar_${req.user.id}_${Date.now()}.${ext}`;
    avatarUrl = await uploadToCloudinaryOrLocal(req.file.buffer, req.file.mimetype, "avatars", filename);
  }
  const profile = await profileService.updateAvatar(req.user.id, avatarUrl);
  return success(res, profile);
});
