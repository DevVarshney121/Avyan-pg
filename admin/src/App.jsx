import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BedDouble,
  Images,
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Utensils,
  X,
} from "lucide-react";
import { ADMIN_EMAIL, supabase } from "./supabase";
import { AnalyticsView } from "./components/AnalyticsView";
import {
  DiningEditor,
  GalleryEditor,
  ListsEditor,
  PageSectionsEditor,
  RoomsEditor,
  SiteSettingsEditor,
} from "./components/CmsEditors";

const NAV_ITEMS = [
  { id: "analytics", label: "Traffic & Enquiries", icon: BarChart3 },
  { id: "sections", label: "Pages & Sections", icon: LayoutGrid },
  { id: "rooms", label: "Rooms & Pricing", icon: BedDouble },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "dining", label: "Dining Menu", icon: Utensils },
  { id: "lists", label: "Facilities & FAQs", icon: ListChecks },
  { id: "settings", label: "Site & Hero", icon: Settings },
];

function LoginScreen() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("password"); // password | magic | setup
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");

    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setErr("Only the authorized admin email (" + ADMIN_EMAIL + ") is allowed.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: ADMIN_EMAIL,
          options: { emailRedirectTo: window.location.href },
        });
        if (error) throw error;
        setMsg("Login link sent to " + ADMIN_EMAIL + ". Check your inbox.");
      } else if (mode === "setup") {
        const { error } = await supabase.auth.signUp({
          email: ADMIN_EMAIL,
          password,
        });
        if (error) throw error;
        setMsg("Admin account created! Check " + ADMIN_EMAIL + " to confirm, or sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: ADMIN_EMAIL,
          password,
        });
        if (error) throw error;
      }
    } catch (ex) {
      setErr(ex.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "var(--accent)" }}>
          <ShieldCheck size={20} />
          <strong style={{ fontSize: 13 }}>Avyan PG · Isolated Admin</strong>
        </div>
        <h1>Admin Sign In</h1>
        <p>Sign in with your authorized Supabase admin account to manage website content and view analytics.</p>

        <div className="field">
          <label>Admin Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {mode !== "magic" && (
          <div className="field">
            <label>{mode === "setup" ? "Create Password (min 6 chars)" : "Password"}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
        )}

        {err && (
          <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 12 }}>{err}</p>
        )}
        {msg && (
          <p style={{ color: "var(--accent-text)", fontSize: 13, marginBottom: 12 }}>{msg}</p>
        )}

        <button className="btn" style={{ width: "100%", marginBottom: 12 }} disabled={busy}>
          {busy
            ? "Please wait..."
            : mode === "magic"
              ? "Send Magic Login Link"
              : mode === "setup"
                ? "Create Admin Password"
                : "Sign In"}
        </button>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, gap: 8 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setMode(mode === "magic" ? "password" : "magic")}
          >
            {mode === "magic" ? "Use Password" : "Use Email Link"}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setMode(mode === "setup" ? "password" : "setup")}
          >
            {mode === "setup" ? "Back to Sign In" : "First-time Setup"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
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
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (s && s.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
        supabase.auth.signOut();
        setSession(null);
      } else {
        setSession(s);
      }
      setAuthReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => {
      if (s && s.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
        supabase.auth.signOut();
        setSession(null);
      } else {
        setSession(s);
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
  if (!session) return <LoginScreen />;

  return (
    <>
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
            <span>{session.user.email}</span>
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
            <button
              className="nav-btn"
              onClick={() => supabase.auth.signOut()}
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
    </>
  );
}
