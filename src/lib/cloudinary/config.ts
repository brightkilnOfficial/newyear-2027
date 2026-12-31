import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_FOLDER = "newyear-surprises";
export const MAX_PHOTOS = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp"] as const;
const ALLOWED_FORMAT_SET = new Set<string>(ALLOWED_FORMATS);

export function isAllowedFormat(format: string): boolean {
  return ALLOWED_FORMAT_SET.has(format.toLowerCase());
}

export function isOwnedPublicId(publicId: string): boolean {
  return (
    publicId.startsWith(`${CLOUDINARY_FOLDER}/`) &&
    !publicId.includes("..") &&
    !publicId.includes("\\")
  );
}

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are not configured on the server.");
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  return { cloudName, apiKey, apiSecret };
}

export function createUploadSignature() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const uploadParams: Record<string, string | number> = {
    folder: CLOUDINARY_FOLDER,
    timestamp,
    allowed_formats: ALLOWED_FORMATS.join(","),
    unique_filename: "true",
    overwrite: "false",
  };
  const signature = cloudinary.utils.api_sign_request(uploadParams, apiSecret);

  return {
    cloudName,
    apiKey,
    folder: CLOUDINARY_FOLDER,
    timestamp,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    maxBytes: MAX_IMAGE_BYTES,
    allowedFormats: ALLOWED_FORMATS,
    uploadParams,
  };
}
