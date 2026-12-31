import type { SupabaseClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";
import {
  ALLOWED_FORMATS,
  MAX_IMAGE_BYTES,
  MAX_PHOTOS,
  getCloudinaryConfig,
  isAllowedFormat,
  isOwnedPublicId,
} from "@/lib/cloudinary/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type SurprisePhotoRef = { publicId: string; secureUrl: string };
export type CreateSurpriseInput = {
  recipientName: string;
  senderName: string | null;
  message: string | null;
  photos: SurprisePhotoRef[];
};

export type VerifiedResource = {
  public_id: string;
  secure_url: string;
  format?: string;
  bytes?: number;
};

export type SurpriseServiceDeps = {
  getResource: (publicId: string) => Promise<VerifiedResource>;
  deleteResources: (publicIds: string[]) => Promise<unknown>;
  createRecord: (input: CreateSurpriseInput) => Promise<{ id: string; status: string }>;
};

export class SurpriseError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly cleanupPublicIds: string[] = [],
  ) {
    super(message);
    this.name = "SurpriseError";
  }
}

export function defaultDeps(): SurpriseServiceDeps {
  return {
    getResource: async (publicId) => {
      getCloudinaryConfig();
      const resource = await cloudinary.api.resource(publicId, {
        resource_type: "image",
      });
      return {
        public_id: resource.public_id,
        secure_url: resource.secure_url,
        format: resource.format,
        bytes: resource.bytes,
      };
    },
    deleteResources: async (publicIds) => {
      if (!publicIds.length) return;
      getCloudinaryConfig();
      await cloudinary.api.delete_resources(publicIds, {
        resource_type: "image",
      });
    },
    createRecord: async (input) => {
      const supabase: SupabaseClient = getSupabaseServerClient();
      const { data, error } = await supabase.rpc("create_surprise", {
        p_recipient_name: input.recipientName,
        p_sender_name: input.senderName,
        p_message: input.message,
        p_photos: input.photos.map((p) => ({
          publicId: p.publicId,
          secureUrl: p.secureUrl,
        })),
      });
      if (error) throw new Error(`Unable to save your surprise: ${error.message}`);
      return { id: String(data), status: "active" };
    },
  };
}

export function validateCreateInput(
  raw: unknown,
): { ok: true; value: CreateSurpriseInput } | { ok: false; message: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "Invalid request body." };
  }
  const body = raw as Record<string, unknown>;
  const recipientName =
    typeof body.recipientName === "string" ? body.recipientName.trim() : "";
  if (!recipientName || recipientName.length > 40) {
    return { ok: false, message: "Enter your friend's name (1–40 characters)." };
  }

  const senderName =
    typeof body.senderName === "string" ? body.senderName.trim() : "";
  if (senderName.length > 40) {
    return { ok: false, message: "Your name must be 40 characters or fewer." };
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (message.length > 300) {
    return {
      ok: false,
      message: "Personal message must be 300 characters or fewer.",
    };
  }

  if (!Array.isArray(body.photos) || body.photos.length !== MAX_PHOTOS) {
    return { ok: false, message: "Exactly five photos are required." };
  }

  const photos: SurprisePhotoRef[] = [];
  const seen = new Set<string>();
  for (const item of body.photos) {
    if (!item || typeof item !== "object") {
      return { ok: false, message: "Invalid photo data." };
    }
    const entry = item as Record<string, unknown>;
    const publicId = typeof entry.publicId === "string" ? entry.publicId.trim() : "";
    const secureUrl = typeof entry.secureUrl === "string" ? entry.secureUrl.trim() : "";

    if (!isOwnedPublicId(publicId)) {
      return { ok: false, message: "One or more photos are not valid uploaded assets." };
    }
    if (!secureUrl.startsWith("https://res.cloudinary.com/")) {
      return { ok: false, message: "One or more photo URLs are not valid." };
    }
    if (seen.has(publicId)) {
      return { ok: false, message: "Each photo must be unique." };
    }
    seen.add(publicId);
    photos.push({ publicId, secureUrl });
  }

  return {
    ok: true,
    value: {
      recipientName,
      senderName: senderName || null,
      message: message || null,
      photos,
    },
  };
}

/**
 * Verifies all five uploaded assets with Cloudinary, saves the surprise and
 * photo records atomically via Supabase, and cleans up on any failure.
 */
export async function createSurprise(
  input: CreateSurpriseInput,
  deps: SurpriseServiceDeps = defaultDeps(),
): Promise<{ id: string; status: string; photoCount: number }> {
  const cleanupIds = input.photos.map((p) => p.publicId);

  try {
    getCloudinaryConfig();
    const verified = await Promise.all(
      input.photos.map(async (photo) => {
        const resource = await deps.getResource(photo.publicId);
        if (
          !resource ||
          resource.public_id !== photo.publicId ||
          !isOwnedPublicId(resource.public_id)
        ) {
          throw new Error("An uploaded photo could not be verified.");
        }
        if (resource.secure_url !== photo.secureUrl) {
          throw new Error("An uploaded photo URL could not be verified.");
        }
        if (resource.format && !isAllowedFormat(resource.format)) {
          throw new Error("Only JPEG, PNG, and WebP images are allowed.");
        }
        if (typeof resource.bytes === "number" && resource.bytes > MAX_IMAGE_BYTES) {
          throw new Error("Each image must be 5 MB or smaller.");
        }
        return { publicId: resource.public_id, secureUrl: resource.secure_url };
      }),
    );

    const record = await deps.createRecord({ ...input, photos: verified });
    return { id: record.id, status: record.status, photoCount: verified.length };
  } catch (error) {
    try {
      await deps.deleteResources(cleanupIds);
    } catch {
      // Cleanup is best-effort; never mask the primary error.
    }
    const message =
      error instanceof Error ? error.message : "We couldn't create your surprise.";
    const isConfig = message.includes("not configured");
    throw new SurpriseError(message, isConfig ? 500 : 502, cleanupIds);
  }
}

export { ALLOWED_FORMATS, MAX_IMAGE_BYTES, MAX_PHOTOS };
