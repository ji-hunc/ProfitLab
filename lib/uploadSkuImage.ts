import type { SupabaseClient } from "@supabase/supabase-js";

/** Uploads an image to the sku-images bucket and returns its public URL. */
export async function uploadSkuImage(
  supabase: SupabaseClient,
  userId: string,
  file: File,
): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error: upErr } = await supabase.storage.from("sku-images").upload(path, file);
  if (upErr) throw upErr;
  const { data } = supabase.storage.from("sku-images").getPublicUrl(path);
  return data.publicUrl;
}
