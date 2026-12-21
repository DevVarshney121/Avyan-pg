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
        setMsg("Password updated successfully! You can now sign in.");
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
            color: "var(--accent)",
          }}
        >
          <ShieldCheck size={20} />
          <strong style={{ fontSize: 13 }}>Avyan PG · Isolated Admin</strong>
        </div>

        <h1>{mode === "forgot" ? "Reset Password" : "Admin Sign In"}</h1>
        <p>
          {mode === "forgot"
            ? "Verify your Date of Birth (DD-MM-YYYY) or Old Password to set a new password."
            : "Enter your admin username and password to continue."}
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

        {err && (
          <p style={{ color: "var(--danger)", fontSize: 13, marginBottom: 12 }}>
            {err}
          </p>
        )}
        {msg && (
          <p
            style={{
              color: "var(--accent-text)",
              fontSize: 13,
              marginBottom: 12,
            }}
          >
            {msg}
          </p>
        )}

        <button
          className="btn"
          style={{ width: "100%", marginBottom: 12 }}
          disabled={busy}
        >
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
