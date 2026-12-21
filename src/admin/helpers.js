import { supabase } from "../supabase";

export { supabase };
export const ADMIN_EMAIL = "avyanpg@gmail.com";

export async function uploadMediaFile(file, folder = "uploads") {
  const ext = file.name.split(".").pop() || "jpg";
  const cleanName = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .toLowerCase();
  const path = `${folder}/${Date.now()}-${cleanName}.${ext}`;

  const { error } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}
