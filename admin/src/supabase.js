import { createClient } from "@supabase/supabase-js";

export const ADMIN_EMAIL = "avyanpg@gmail.com";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://ljvcscfjlrolwzqjtfqf.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqdmNzY2ZqbHJvbHd6cWp0ZnFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4ODYyMjIsImV4cCI6MjExMzQ2MjIyMn0.fOmd_uhjfDcnLSmIYXSVd_inOiq5vfocworH1dfRHwA";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
