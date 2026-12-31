import { createClient } from "@supabase/supabase-js";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CLOUDINARY_PREFIX = "https://res.cloudinary.com/";

export type ViewerSurprise = {
  id: string;
  recipientName: string;
  senderName: string | null;
  message: string | null;
  /** Exactly five Cloudinary secure URLs in ascending position order (1..5). */
  photos: [string, string, string, string, string];
};

type ActiveSurpriseRow = {
  recipient_name: string;
  sender_name: string | null;
  message: string | null;
  expires_at: string | null;
  photo_1_url: string;
  photo_2_url: string;
  photo_3_url: string;
  photo_4_url: string;
  photo_5_url: string;
};

export function isValidSurpriseId(id: string): boolean {
  return UUID_RE.test(id);
}

/**
 * Reads one active, unexpired surprise via the narrowly scoped
 * get_active_surprise(p_id) SECURITY DEFINER RPC. Anon has no direct table
 * access; the RPC returns only that UUID and its five ordered photo URLs.
 * Caching is disabled so personalized content is never shared across visitors.
 */
export async function getActiveSurprise(
  id: string,
): Promise<ViewerSurprise | null> {
  if (!isValidSurpriseId(id)) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });

  const { data, error } = await supabase
    .rpc("get_active_surprise", { p_id: id })
    .maybeSingle();

  if (error || !data) return null;
  const row = data as ActiveSurpriseRow;
  if (!row.recipient_name) return null;

  const photos = [
    row.photo_1_url,
    row.photo_2_url,
    row.photo_3_url,
    row.photo_4_url,
    row.photo_5_url,
  ];
  if (
    photos.some(
      (photo) =>
        typeof photo !== "string" || !photo.startsWith(CLOUDINARY_PREFIX),
    )
  ) {
    return null;
  }

  return {
    id,
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    message: row.message,
    photos: photos as [string, string, string, string, string],
  };
}
