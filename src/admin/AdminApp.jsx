import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  Images,
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  Utensils,
  X,
} from "lucide-react";
import { supabase } from "../supabase";
import { ADMIN_EMAIL } from "./helpers";
import "./admin.css";
import { AnalyticsView } from "./AnalyticsView";
import {
  DiningEditor,
  GalleryEditor,
  ListsEditor,
  PageSectionsEditor,
  RoomsEditor,
  SiteSettingsEditor,
} from "./CmsEditors";

const NAV_ITEMS = [
  { id: "analytics", label: "Traffic & Enquiries", icon: BarChart3 },
  { id: "sections", label: "Pages & Sections", icon: LayoutGrid },
  { id: "rooms", label: "Rooms & Pricing", icon: BedDouble },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "dining", label: "Dining Menu", icon: Utensils },
  { id: "lists", label: "Facilities & FAQs", icon: ListChecks },
  { id: "settings", label: "Site & Hero", icon: Settings },
];

export default function AdminApp({ onExit }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState("analytics");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    settings: null,
    sections: [],
    rooms: [],
    facilities: [],
    menu: [],
    gallery: [],
    faqs: [],
    places: [],
    enquiries: [],
    traffic: [],
  });

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }, []);

  useEffect(() => {
    document.title = "Avyan PG · HappyBirthday";
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (s && s.user?.email?.toLowerCase() === ADMIN_EMAIL) {
        setSession(s);
      } else {
        setSession(null);
      }
      setAuthReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => {
      if (s && s.user?.email?.toLowerCase() === ADMIN_EMAIL) {
        setSession(s);
      } else {
        setSession(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadAll = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    const [
      settingsRes,
      sectionsRes,
      roomsRes,
      facilitiesRes,
      menuRes,
      galleryRes,
      faqsRes,
      placesRes,
      enquiriesRes,
      trafficRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("page_sections").select("*").order("sort_order", { ascending: true }),
      supabase.from("rooms").select("*").order("sort_order", { ascending: true }),
      supabase.from("facilities").select("*").order("sort_order", { ascending: true }),
      supabase.from("dining_menu").select("*").order("day_index", { ascending: true }),
      supabase.from("gallery_items").select("*").order("sort_order", { ascending: true }),
      supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
      supabase.from("nearby_places").select("*").order("sort_order", { ascending: true }),
      supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("traffic_events").select("*").order("created_at", { ascending: false }).limit(2000),
    ]);

    setData({
      settings: settingsRes.data || null,
      sections: sectionsRes.data || [],
      rooms: roomsRes.data || [],
      facilities: facilitiesRes.data || [],
      menu: menuRes.data || [],
      gallery: galleryRes.data || [],
      faqs: faqsRes.data || [],
      places: placesRes.data || [],
      enquiries: enquiriesRes.data || [],
      traffic: trafficRes.data || [],
    });
    setLoading(false);
  }, [session]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (!authReady) return null;
  if (!session) {
    if (onExit) onExit();
    return null;
  }

  return (
    <div className="admin-root">
      <div className="mobile-bar">
        <strong>Avyan PG Admin</strong>
        <button className="btn btn-outline btn-sm" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      <div className="app-shell">
        <aside className={"sidebar " + (mobileOpen ? "open" : "")}>
          <div className="brand-box">
            <strong>Avyan PG Admin</strong>
            <span>Dev@551455</span>
          </div>

          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={"nav-btn " + (tab === id ? "active" : "")}
              onClick={() => {
                setTab(id);
                setMobileOpen(false);
              }}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}

          <div className="sidebar-foot">
            <button className="nav-btn" onClick={onExit}>
              <ArrowLeft size={17} />
              View Website
            </button>
            <button
              className="nav-btn"
              onClick={async () => {
                await supabase.auth.signOut();
                if (onExit) onExit();
              }}
              style={{ color: "var(--danger)" }}
            >
              <LogOut size={17} />
              Sign Out
            </button>
          </div>
        </aside>

        <main className="main-area">
          {loading && !data.settings ? (
            <p style={{ color: "var(--muted)" }}>Loading Avyan PG data...</p>
          ) : (
            <>
              {tab === "analytics" && (
                <AnalyticsView
                  traffic={data.traffic}
                  enquiries={data.enquiries}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
              {tab === "sections" && (
                <PageSectionsEditor
                  sections={data.sections}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
              {tab === "rooms" && (
                <RoomsEditor
                  rooms={data.rooms}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
              {tab === "gallery" && (
                <GalleryEditor
                  items={data.gallery}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
              {tab === "dining" && (
                <DiningEditor
                  menu={data.menu}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
              {tab === "lists" && (
                <ListsEditor
                  facilities={data.facilities}
                  faqs={data.faqs}
                  places={data.places}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
              {tab === "settings" && (
                <SiteSettingsEditor
                  settings={data.settings}
                  onRefresh={loadAll}
                  notify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
