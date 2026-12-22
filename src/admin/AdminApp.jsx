import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  Home,
  Images,
  LayoutGrid,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Utensils,
  X,
} from "lucide-react";
import { supabase } from "../supabase";
import { ADMIN_EMAIL } from "./helpers";
import "./admin.css";
import {
  EnquiriesPage,
  OverviewPage,
  TrafficPage,
} from "./AnalyticsView";
import {
  DiningEditor,
  GalleryEditor,
  ListsEditor,
  PageSectionsEditor,
  RoomsEditor,
  SiteSettingsEditor,
} from "./CmsEditors";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "traffic", label: "Traffic & Visitors", icon: BarChart3 },
  { id: "enquiries", label: "Enquiries & Leads", icon: Mail },
  { id: "sections", label: "Pages & Sections", icon: LayoutGrid },
  { id: "rooms", label: "Rooms & Pricing", icon: BedDouble },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "dining", label: "Dining Menu", icon: Utensils },
  { id: "lists", label: "Facilities & FAQs", icon: ListChecks },
  { id: "settings", label: "Site & Hero", icon: Settings },
];

function DevAdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login"); // login | forgot
  const [verifyBy, setVerifyBy] = useState("dob"); // dob | old_password
  const [dob, setDob] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setBusy(true);

    try {
      if (mode === "forgot") {
        const { error: resetErr } = await supabase.rpc("reset_admin_password", {
          p_username: username.trim(),
          p_dob: verifyBy === "dob" ? dob.trim() : "",
          p_old_password: verifyBy === "old_password" ? oldPassword : "",
          p_new_password: newPassword,
        });
        if (resetErr) throw resetErr;
        setMsg("Password updated! Sign in with your new password.");
        setMode("login");
        setPassword("");
        setDob("");
        setOldPassword("");
        setNewPassword("");
      } else {
        const { data: resolvedEmail, error: rpcErr } = await supabase.rpc(
          "resolve_admin_login",
          { p_username: username.trim() },
        );
        if (rpcErr || !resolvedEmail) {
          throw new Error("Invalid username or password");
        }
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email: resolvedEmail,
          password,
        });
        if (authErr) throw new Error("Invalid username or password");
        localStorage.setItem("avyan_admin_login_at", String(Date.now()));
      }
    } catch (ex) {
      setErr(ex.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-root">
      <div className="login-shell">
        <form className="login-card" onSubmit={handleSubmit}>
          <div className="login-badge">
            <ShieldCheck size={18} />
            <span>Avyan PG · Admin Portal</span>
          </div>
          <h1>{mode === "forgot" ? "Reset Password" : "Admin Sign In"}</h1>
          <p>
            {mode === "forgot"
              ? "Verify your Date of Birth (DD-MM-YYYY) or Old Password to reset."
              : "Sign in with your admin username and password."}
          </p>

          <div className="field">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              autoComplete="username"
              required
            />
          </div>

          {mode === "login" ? (
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
            </div>
          ) : (
            <>
              <div className="field">
                <label>Verify Using</label>
                <select
                  value={verifyBy}
                  onChange={(e) => setVerifyBy(e.target.value)}
                >
                  <option value="dob">Date of Birth (DD-MM-YYYY)</option>
                  <option value="old_password">Old Password</option>
                </select>
              </div>
              {verifyBy === "dob" ? (
                <div className="field">
                  <label>Date of Birth</label>
                  <input
                    type="text"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    placeholder="DD-MM-YYYY"
                    required
                  />
                </div>
              ) : (
                <div className="field">
                  <label>Old Password</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter old password"
                    required
                  />
                </div>
              )}
              <div className="field">
                <label>New Password (min 6 chars)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  minLength={6}
                  required
                />
              </div>
            </>
          )}

          {err && <p className="login-err">{err}</p>}
          {msg && <p className="login-ok">{msg}</p>}

          <button className="btn" style={{ width: "100%", marginBottom: 12 }} disabled={busy}>
            {busy
              ? "Please wait..."
              : mode === "forgot"
                ? "Update Password"
                : "Sign In"}
          </button>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setErr("");
                setMsg("");
                setMode(mode === "forgot" ? "login" : "forgot");
              }}
            >
              {mode === "forgot" ? "Back to Sign In" : "Forgot Password?"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminApp({ onExit }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState("overview");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("avyan_admin_theme") || "light",
  );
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
    residents: [],
  });

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }, []);

  useEffect(() => {
    document.title = "Avyan PG · Admin";
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (s && s.user?.email?.toLowerCase() === ADMIN_EMAIL) {
        if (!localStorage.getItem("avyan_admin_login_at")) {
          localStorage.setItem("avyan_admin_login_at", String(Date.now()));
        }
        setSession(s);
      } else {
        setSession(null);
      }
      setAuthReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => {
      if (s && s.user?.email?.toLowerCase() === ADMIN_EMAIL) {
        if (!localStorage.getItem("avyan_admin_login_at")) {
          localStorage.setItem("avyan_admin_login_at", String(Date.now()));
        }
        setSession(s);
      } else {
        setSession(null);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Hidden 5-minute auto-logout timer (no visible timer in UI)
  useEffect(() => {
    if (!session) return;
    const FIVE_MIN = 5 * 60 * 1000;
    const checkExpiry = async () => {
      const loginAt = Number(localStorage.getItem("avyan_admin_login_at") || 0);
      if (loginAt && Date.now() - loginAt >= FIVE_MIN) {
        localStorage.removeItem("avyan_admin_login_at");
        await supabase.auth.signOut();
        setSession(null);
      }
    };
    checkExpiry();
    const id = setInterval(checkExpiry, 5000);
    return () => clearInterval(id);
  }, [session]);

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
      residentsRes,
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
      supabase.from("resident_users").select("*").order("last_login_at", { ascending: false }).limit(200),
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
      residents: residentsRes.data || [],
    });
    setLoading(false);
  }, [session]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Real-time subscription for live visitors & enquiries
  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel("avyan-admin-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "enquiries" },
        (payload) => {
          setData((prev) => ({
            ...prev,
            enquiries: [payload.new, ...prev.enquiries],
          }));
          notify("New enquiry received!");
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "traffic_events" },
        (payload) => {
          setData((prev) => ({
            ...prev,
            traffic: [payload.new, ...prev.traffic],
          }));
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, notify]);

  if (!authReady) return null;
  if (!session) return <DevAdminLogin />;

  return (
    <div className={"admin-root " + (theme === "dark" ? "dark" : "")}>
      <div className="mobile-bar">
        <strong>Avyan PG Admin</strong>
        <div className="row-actions">
          <button
            className="btn btn-danger btn-sm"
            onClick={async () => {
              localStorage.removeItem("avyan_admin_login_at");
              await supabase.auth.signOut();
            }}
          >
            <LogOut size={14} /> Logout
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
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
            <button
              className="nav-btn"
              onClick={() => {
                const next = theme === "dark" ? "light" : "dark";
                setTheme(next);
                localStorage.setItem("avyan_admin_theme", next);
              }}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              {theme === "dark" ? "White Theme" : "Dark Theme"}
            </button>
            <button className="nav-btn" onClick={onExit}>
              <ArrowLeft size={17} />
              View Website
            </button>
            <button
              className="nav-btn"
              onClick={async () => {
                localStorage.removeItem("avyan_admin_login_at");
                await supabase.auth.signOut();
              }}
              style={{ color: "var(--danger)" }}
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </aside>

        <main className="main-area">
          {loading && !data.settings ? (
            <p style={{ color: "var(--muted)" }}>Loading Avyan PG data...</p>
          ) : (
            <>
              {tab === "overview" && (
                <OverviewPage
                  traffic={data.traffic}
                  enquiries={data.enquiries}
                  onRefresh={loadAll}
                  onGoTab={setTab}
                />
              )}
              {tab === "traffic" && (
                <TrafficPage
                  traffic={data.traffic}
                  residents={data.residents}
                  onRefresh={loadAll}
                />
              )}
              {tab === "enquiries" && (
                <EnquiriesPage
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
