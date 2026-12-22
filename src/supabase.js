import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://ljvcscfjlrolwzqjtfqf.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqdmNzY2ZqbHJvbHd6cWp0ZnFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4ODYyMjIsImV4cCI6MjExMzQ2MjIyMn0.fOmd_uhjfDcnLSmIYXSVd_inOiq5vfocworH1dfRHwA";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function resolveMediaUrl(pathOrUrl) {
  if (!pathOrUrl) return "";
  if (
    pathOrUrl.startsWith("http://") ||
    pathOrUrl.startsWith("https://") ||
    pathOrUrl.startsWith("media/") ||
    pathOrUrl.startsWith("/")
  ) {
    return pathOrUrl;
  }
  return "media/" + pathOrUrl + ".jpg";
}

function getSessionId() {
  try {
    let sid = sessionStorage.getItem("avyan_sid");
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8);
      sessionStorage.setItem("avyan_sid", sid);
    }
    return sid;
  } catch {
    return "anon-" + Date.now();
  }
}

function detectTrafficSource(referrer, utmSource) {
  const ref = (referrer || "").toLowerCase();
  const utm = (utmSource || "").toLowerCase();
  if (utm.includes("maps") || ref.includes("maps.google") || ref.includes("goo.gl/maps"))
    return "google_maps";
  if (utm.includes("google") || ref.includes("google.")) return "google_search";
  if (utm.includes("instagram") || ref.includes("instagram.")) return "instagram";
  if (utm.includes("whatsapp") || ref.includes("whatsapp") || ref.includes("wa.me"))
    return "whatsapp";
  if (utm) return utm;
  if (ref) {
    try {
      const host = new URL(referrer).hostname;
      if (host && host !== location.hostname) return "other";
    } catch {
      return "other";
    }
  }
  return "direct";
}

export async function trackPageView(pagePath) {
  try {
    if ((pagePath || "").includes("devadmin")) return;
    const sid = getSessionId();
    const key = "avyan_pv_" + pagePath;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");

    const params = new URLSearchParams(location.search);
    const utmSource = params.get("utm_source") || "";
    const utmMedium = params.get("utm_medium") || "";
    const utmCampaign = params.get("utm_campaign") || "";
    const referrer = document.referrer || "";
    const source = detectTrafficSource(referrer, utmSource);
    const deviceType = window.innerWidth <= 768 ? "mobile" : "desktop";

    await supabase.from("traffic_events").insert({
      session_id: sid,
      page_path: pagePath || location.pathname || "/",
      referrer,
      source,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      device_type: deviceType,
    });
  } catch {
    // Non-blocking analytics
  }
}

export async function trackEnquiry({
  channel,
  enquiryType = "General",
  name = "",
  mobile = "",
  roomId = "",
  roomTitle = "",
  plan = "",
  moveInDate = "",
  note = "",
}) {
  try {
    const { error } = await supabase.from("enquiries").insert({
      channel,
      enquiry_type: enquiryType,
      name,
      mobile,
      room_id: roomId,
      room_title: roomTitle,
      plan,
      move_in_date: moveInDate,
      note,
      page_path: (location.pathname + location.search).slice(0, 240),
    });
    if (error) console.error("Enquiry save error:", error.message);
  } catch (err) {
    console.error("Enquiry save failed:", err);
  }
}

export async function fetchCmsData() {
  const [
    settingsRes,
    sectionsRes,
    roomsRes,
    facilitiesRes,
    menuRes,
    galleryRes,
    faqsRes,
    placesRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("page_sections")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("rooms")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("facilities")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("dining_menu")
      .select("*")
      .order("day_index", { ascending: true }),
    supabase
      .from("gallery_items")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("faqs")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("nearby_places")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  return {
    settings: settingsRes.data || null,
    sections: sectionsRes.data || [],
    rooms: roomsRes.data || null,
    facilities: facilitiesRes.data || null,
    menu: menuRes.data || null,
    gallery: galleryRes.data || null,
    faqs: faqsRes.data || null,
    places: placesRes.data || null,
  };
}
