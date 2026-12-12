import "server-only";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "post-images";

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

export async function createSignedUpload(path: string) {
  const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error(error.message);
  return data; // { signedUrl, path, token }
}

export function getPublicUrl(path: string) {
  return admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}