import { Social, Whats, AutoVideo, Router, MapPanel } from "./Experience";
import { CmsProvider, useCms } from "./CmsContext";
import { resolveMediaUrl, supabase, trackEnquiry } from "./supabase";
import { Instagram } from "lucide-react";
import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  Pause,
  UserRound,
  Search,
  Check,
  ChevronRight,
  Navigation,
  Leaf,
  X,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Play,
  House,
  BedDouble,
  Images,
  CalendarDays,
  Users,
  Wifi,
  Utensils,
  Plus,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Rotate3D,
  TrainFront,
  GraduationCap,
  ShoppingBag,
  KeyRound,
} from "lucide-react";

import "./style.css";
import "./pages.css";
import "./night.css";
import "./hostel.css";
import "./upgrade.css";
import { categories, directions } from "./nearby";

const price = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const label = (t) => <div className="eyebrow">{t}</div>;
const head = (a, b, c) => (
  <div className="heading2">
    {a && label(a)}
    <h2>{b}</h2>
    {c && <p>{c}</p>}
  </div>
);
const list = (arr) => (
  <div className="list">
    {arr.map(([a, b, Icon], i) => (
      <div className="item" key={i}>
        {Icon && <Icon size={23} />}
        <div>
          <b>{a}</b>
          <p>{b}</p>
        </div>
      </div>
    ))}
  </div>
);
const lines = (arr) => (
  <div>
    {arr.map(([a, b], i) => (
      <div className="line" key={i}>
        <span>{a}</span>
        <b>{b}</b>
      </div>
    ))}
  </div>
);

function Brand({ name }) {
  const parts = (name || "Avyan Resident PG & Hostel").split(" ");
  const first = parts[0] || "Avyan";
  const rest = parts.slice(1).join(" ") || "Resident PG & Hostel";
  return (
    <div className="brand">
      {first}
      <span>{rest}</span>
    </div>
  );
}

function Modal({ close, title, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div className="modal">
        <div className="spread">
          <h3>{title}</h3>
          <button className="circle" onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

const nav = ["Home", "Rooms", "Dining", "Gallery", "Location", "Contact"];
const links = ["/", "/rooms", "/dining", "/gallery", "/location", "/contact"];
const actions = ["Request call", "Book a seat", "Sign in"];
const Requests = React.createContext(null);

function useSiteLinks() {
  const { cms } = useCms();
  const s = cms.settings;
  const wa = (text) =>
    "https://wa.me/" + s.phone + "?text=" + encodeURIComponent(text);
  const send = s.phone
    ? wa("Hi Avyan, are beds available?")
    : "/contact#enquire";
  const phone = s.phone ? "tel:+" + s.phone : "/contact#enquire";
  return { s, wa, send, phone, mapLink: s.map_url };
}

function current(rooms) {
  const slug = location.pathname
    .replace(/\/+$/, "")
    .split("/")
    .pop()
    .replace(/\.html$/, "");
  const active =
    slug === "room"
      ? 1
      : Math.max(
          0,
          nav.findIndex((n) => n.toLowerCase() === slug),
        );
  const query = new URLSearchParams(location.search);
  const selected =
    rooms.find((r) => r.id === query.get("id")) || rooms[1] || rooms[0];
  return { slug, active, selected, query };
}

const range = (r, x = 1) => price(r.rent * x) + "–" + price(r.high * x);
const pic = (src, alt = "", style = "") => (
  <img
    className={style}
    loading="lazy"
    src={resolveMediaUrl(src)}
    alt={alt}
  />
);
const details = (r) => "/room?id=" + r.id;

function Hero() {
  const { cms } = useCms();
  const { s, phone } = useSiteLinks();
  const rooms = cms.rooms;
  const minRent = rooms.length ? Math.min(...rooms.map((r) => r.rent)) : 13500;
  const featured = rooms[1] || rooms[0];
  const turn = useRef(null);
  const [motion, move] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <section id="Home">
      <div className="hero wrap">
        <div className="pitch">
          <a className="eyebrow" href={"/location"}>
            <MapPin size={17} />
            {s.hero_eyebrow || s.area}
          </a>
          <h1>
            {s.hero_title_line1 || "LIVE EASY."}
            <span>{s.hero_title_line2 || "FEEL AT HOME."}</span>
          </h1>
          <p>
            {s.hero_subtitle || (
              <>
                Boys’ PG from <b>{price(minRent)}/month</b> with unlimited
                vegetarian meals, Wi-Fi and housekeeping.
              </>
            )}
          </p>
          <div className="actions">
            <a className="btn" href={"/rooms"}>
              {s.hero_cta_text || "Explore rooms"} <ArrowRight />
            </a>
            <a
              className="callhero"
              href={phone}
              onClick={() =>
                trackEnquiry({ channel: "call", enquiryType: "Hero Call Now" })
              }
            >
              <Phone size={17} />
              Call now
            </a>
          </div>
        </div>
        <div className="display-room">
          <div className="room-shadow" />
          <Suspense
            fallback={
              <img
                className="model-poster"
                alt="Twin room"
                src="media/room-poster.png"
              />
            }
          >
            <Tour hero controller={turn} motion={motion} />
          </Suspense>
          {featured && (
            <a className="float rate" href={details(featured)}>
              <BedDouble />
              <div>
                <small>{featured.title}</small>
                <strong>
                  {price(featured.rent)}
                  <span> / mo</span>
                </strong>
              </div>
            </a>
          )}
          <a className="float photo-link" href="/gallery">
            <img
              src={resolveMediaUrl(s.hero_image || "media/twin.jpg")}
              alt="Twin bedroom"
            />
            <span>
              <Images size={15} /> Gallery <ArrowUpRight size={14} />
            </span>
          </a>
          <div className="orbit-tools">
            <button
              aria-label={motion ? "Pause animation" : "Play animation"}
              onClick={() => move(!motion)}
            >
              {motion ? <Pause /> : <Play />}
            </button>
            <button
              title="Rotate left"
              aria-label="Rotate left"
              onClick={() => turn.current?.(-0.42)}
            >
              <ArrowLeft />
            </button>
            <button
              title="Rotate right"
              aria-label="Rotate right"
              onClick={() => turn.current?.(0.42)}
            >
              <ArrowRight />
            </button>
          </div>
          <button
            title="Reset view"
            className="rotate-help"
            onClick={() => turn.current?.(0)}
          >
            <Rotate3D size={20} /> Drag to rotate
          </button>
        </div>
      </div>
    </section>
  );
}

function Tabs({ items, value, change }) {
  return (
    <div className="tabs">
      {items.map((a, k) => (
        <button
          type="button"
          key={k}
          aria-pressed={k === value}
          className={k === value ? "on" : ""}
          onClick={() => change(k)}
        >
          {a}
        </button>
      ))}
    </div>
  );
}

function Meals() {
  const { cms } = useCms();
  const [i, set] = useState(0);
  const dayMenu = cms.menu[i] || ["", "", ""];
  return (
    <>
      <Tabs
        items={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
        value={i}
        change={set}
      />
      {lines(["Breakfast", "Lunch", "Dinner"].map((m, k) => [m, dayMenu[k]]))}
    </>
  );
}

const Tour = lazy(() => import("./Tour"));
const AdminApp = lazy(() => import("./admin/AdminApp"));
function RoomTour() {
  const [motion, move] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  return (
    <div id="tour" className="autoTour">
      <Suspense fallback={<img src="media/room-poster.png" alt="Twin room" />}>
        <Tour motion={motion} />
      </Suspense>
      <button
        aria-label={motion ? "Pause animation" : "Play animation"}
        className="circle"
        onClick={() => move(!motion)}
      >
        {motion ? <Pause /> : <Play />}
      </button>
    </div>
  );
}

function useTilt() {
  useEffect(() => {
    const allow = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    if (!allow.matches) return;
    const items = [
      ...document.querySelectorAll(
        ".card,.tiles>div,.float,.cover,.mainpic,.shortpic,.pair .zoom,.mosaic>div",
      ),
    ];
    const remove = items.map((item) => {
      function point(e) {
        const box = item.getBoundingClientRect();
        item.style.setProperty(
          "--rx",
          ((e.clientY - box.top) / box.height - 0.5) * -8 + "deg",
        );
        item.style.setProperty(
          "--ry",
          ((e.clientX - box.left) / box.width - 0.5) * 10 + "deg",
        );
      }
      function clear() {
        item.style.removeProperty("--rx");
        item.style.removeProperty("--ry");
      }
      item.addEventListener("pointermove", point);
      item.addEventListener("pointerleave", clear);
      return () => {
        item.removeEventListener("pointermove", point);
        item.removeEventListener("pointerleave", clear);
      };
    });
    return () => remove.forEach((f) => f());
  }, []);
}

function Action({ type = 1, room, children, style = "btn", plan }) {
  const open = React.useContext(Requests);
  return (
    <button
      className={style}
      aria-label={type === 1 ? undefined : actions[type]}
      onClick={() => open({ type, room, plan })}
    >
      {children || actions[type]}
    </button>
  );
}

function SignInForm({ onClose }) {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("choose"); // choose | verify
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user && session.user.email !== "avyanpg@gmail.com") {
        setUser(session.user);
      }
    });
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  async function handleGoogleLogin() {
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + window.location.pathname,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) throw error;
    } catch (ex) {
      setErr(ex.message || "Unable to connect to Google.");
      setBusy(false);
    }
  }

  async function sendEmailOtp(e) {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanEmail === "avyanpg@gmail.com"
    ) {
      setErr("Please enter a valid personal email address.");
      return;
    }
    if (resendIn > 0 && !e) return;
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: window.location.origin + window.location.pathname,
        },
      });
      if (error) {
        const m = (error.message || "").toLowerCase();
        if (m.includes("rate limit") || error.status === 429) {
          throw new Error(
            "Too many email requests. Please wait a few minutes or use Continue with Google.",
          );
        }
        throw error;
      }
      setStep("verify");
      setResendIn(60);
      setMsg("Verification email sent to " + cleanEmail);
    } catch (ex) {
      setErr(ex.message || "Could not send verification email.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtpCode(e) {
    e.preventDefault();
    const cleanCode = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(cleanCode)) {
      setErr("Please enter a valid 6-digit verification code.");
      return;
    }
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: cleanCode,
        type: "email",
      });
      if (error) {
        const m = (error.message || "").toLowerCase();
        if (m.includes("expired")) {
          throw new Error(
            "This verification code has expired. Please click Resend code.",
          );
        }
        throw new Error(
          "Invalid or expired 6-digit code. Please check your email and try again.",
        );
      }
      if (data?.user) {
        setUser(data.user);
        if (onClose) onClose();
      }
    } catch (ex) {
      setErr(ex.message || "Verification failed.");
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <p style={{ margin: 0 }}>
          Signed in as <b>{user.email}</b>
        </p>
        <button
          type="button"
          className="req"
          onClick={async () => {
            await supabase.auth.signOut();
            setUser(null);
            if (onClose) onClose();
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  if (step === "verify") {
    return (
      <form className="shortform" onSubmit={verifyOtpCode}>
        <div style={{ textAlign: "center", marginBottom: 6 }}>
          <h4 style={{ margin: "0 0 6px", fontSize: 18 }}>Check your email</h4>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>
            Enter the 6-digit code or click the sign-in link sent to{" "}
            <b>{email}</b>
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 14,
              marginTop: 8,
              fontSize: 12,
            }}
          >
            <button
              type="button"
              disabled={resendIn > 0 || busy}
              onClick={() => sendEmailOtp()}
              style={{
                background: "none",
                border: 0,
                padding: 0,
                color: "inherit",
                textDecoration: "underline",
                cursor: resendIn > 0 ? "default" : "pointer",
                opacity: resendIn > 0 ? 0.55 : 1,
              }}
            >
              {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("choose");
                setCode("");
                setErr("");
                setMsg("");
              }}
              style={{
                background: "none",
                border: 0,
                padding: 0,
                color: "inherit",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Change email
            </button>
          </div>
        </div>

        <label>
          6-digit verification code
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            autoComplete="one-time-code"
            required
          />
        </label>

        {err && (
          <p role="alert" style={{ fontSize: 13, margin: 0, color: "#ef4444" }}>
            {err}
          </p>
        )}
        {msg && <p style={{ fontSize: 13, margin: 0 }}>{msg}</p>}

        <button
          className="btn"
          style={{ width: "100%", justifyContent: "center" }}
          disabled={busy}
        >
          {busy ? "Verifying…" : "Verify & Sign in"}
        </button>
      </form>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <button
        type="button"
        className="req"
        style={{ width: "100%", justifyContent: "center", gap: 10 }}
        disabled={busy}
        onClick={handleGoogleLogin}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.52 12.27c0-.85-.08-1.68-.22-2.47H12v4.68h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.59H1.27a12 12 0 0 0 0 10.82l4.01-3.11Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.27 6.59l4.01 3.11C6.23 6.86 8.88 4.75 12 4.75Z"
          />
        </svg>
        {busy ? "Please wait…" : "Continue with Google"}
      </button>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 12,
          opacity: 0.65,
        }}
      >
        <span style={{ flex: 1, height: 1, background: "currentColor", opacity: 0.25 }} />
        <span>OR</span>
        <span style={{ flex: 1, height: 1, background: "currentColor", opacity: 0.25 }} />
      </div>

      <form className="shortform" onSubmit={sendEmailOtp}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />
        </label>

        {err && (
          <p role="alert" style={{ fontSize: 13, margin: 0, color: "#ef4444" }}>
            {err}
          </p>
        )}

        <button className="btn" style={{ width: "100%", justifyContent: "center" }} disabled={busy}>
          {busy ? "Sending code…" : "Continue with email"}
        </button>
      </form>
    </div>
  );
}

function Form({ type = 3, room, plan, onClose }) {
  const { cms } = useCms();
  const { s, wa } = useSiteLinks();
  const rooms = cms.rooms;
  const [choice, choose] = useState(room?.id || ""),
    [term, select] = useState(plan || "Monthly"),
    [state, status] = useState("");
  const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);

  if (type === 2) return <SignInForm onClose={onClose} />;
  if (state === "ok")
    return (
      <div role="status">
        <h3>Enquiry sent</h3>
        <p>
          We received your request. Your seat is confirmed only after the team
          contacts you.
        </p>
        <button className="req" onClick={() => status("")}>
          New enquiry
        </button>
      </div>
    );

  async function submit(e) {
    e.preventDefault();
    if (state === "sending") return;
    const data = new FormData(e.currentTarget);
    const subject = actions[type] || "Room enquiry";
    const roomName = rooms.find((r) => r.id === choice)?.title || "Any room";
    const visitorName = (data.get("name") || "").toString().trim();
    const visitorMobile = (data.get("mobile") || "").toString().trim();
    const moveIn = (data.get("date") || "").toString();
    const noteText = (data.get("note") || "").toString();

    const message = [
      "Hi Avyan, " + subject,
      "Name: " + visitorName,
      "Mobile: " + visitorMobile,
      "Room: " + roomName,
      choice && "Plan: " + term,
      moveIn && "Move-in: " + moveIn,
      noteText,
    ]
      .filter(Boolean)
      .join("\n");

    if (e.nativeEvent.submitter?.value === "whatsapp") {
      await trackEnquiry({
        channel: "whatsapp",
        enquiryType: subject,
        name: visitorName,
        mobile: visitorMobile,
        roomId: choice,
        roomTitle: roomName,
        plan: choice ? term : "Undecided",
        moveInDate: moveIn,
        note: noteText,
      });
      window.location.assign(wa(message));
      return;
    }

    status("sending");
    await trackEnquiry({
      channel: "email",
      enquiryType: subject,
      name: visitorName,
      mobile: visitorMobile,
      roomId: choice,
      roomTitle: roomName,
      plan: choice ? term : "Undecided",
      moveInDate: moveIn,
      note: noteText,
    });

    if (s.formspree_endpoint) {
      data.set("subject", "Avyan PG · " + subject);
      data.set("room", roomName);
      data.set("plan", choice ? term : "Undecided");
      data.set("message", message);
      const controller = new AbortController(),
        timer = setTimeout(() => controller.abort(), 15000);
      try {
        await fetch(s.formspree_endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
          signal: controller.signal,
        });
      } catch {
        // Supabase already saved the enquiry reliably
      } finally {
        clearTimeout(timer);
      }
    }
    status("ok");
  }

  return (
    <form
      className="shortform"
      method="post"
      action={s.formspree_endpoint || "#"}
      onSubmit={submit}
    >
      <label>
        Name
        <input
          name="name"
          placeholder="Your name"
          autoComplete="name"
          pattern={".*\\S.*"}
          maxLength={65}
          required
        />
      </label>
      <label>
        Mobile number
        <input
          name="mobile"
          type="tel"
          autoComplete="tel"
          inputMode="numeric"
          placeholder="10-digit number"
          pattern="[0-9]{10}"
          maxLength={10}
          required
        />
      </label>
      {type !== 0 && (
        <label>
          Room
          <select
            required={type === 1}
            value={choice}
            onChange={(e) => {
              choose(e.target.value);
              select("Monthly");
            }}
          >
            <option value="">
              {type === 1 ? "Choose a room" : "Any room"}
            </option>
            {rooms.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
      )}
      {choice === "twin" && (
        <label>
          Plan
          <select value={term} onChange={(e) => select(e.target.value)}>
            <option>Monthly</option>
            <option>Yearly</option>
          </select>
        </label>
      )}
      {type === 1 && (
        <label>
          Move-in date (optional)
          <input type="date" name="date" min={today} />
        </label>
      )}
      {type === 3 && (
        <label>
          Question (optional)
          <input
            name="note"
            maxLength={250}
            placeholder="What would you like to know?"
          />
        </label>
      )}
      <div className="channels">
        <button disabled={state === "sending"} value="whatsapp" className="req">
          <Whats />
          WhatsApp
        </button>
        <button className="btn" disabled={state === "sending"} value="email">
          <Mail size={16} />
          {state === "sending" ? "Sending…" : "Submit"}
        </button>
      </div>
      <small>WhatsApp opens a draft. Submit sends your enquiry by email.</small>
      {state === "error" && (
        <p role="alert">
          Couldn’t confirm delivery. Try again or use WhatsApp.
        </p>
      )}
    </form>
  );
}

function Header({ residentUser, onLogout }) {
  const { cms } = useCms();
  const { s, phone } = useSiteLinks();
  const { active } = current(cms.rooms);
  return (
    <header className={active ? "solid" : ""}>
      <div className="wrap spread">
        <a href="/">
          <Brand name={s.pg_name} />
        </a>
        <nav>
          {nav.map((n, i) => (
            <a key={n} className={i === active ? "active" : ""} href={links[i]}>
              {n}
            </a>
          ))}
        </nav>
        <div className="toolsbar">
          <a
            className="req"
            href={phone}
            aria-label={"Call " + s.phone}
            onClick={() =>
              trackEnquiry({ channel: "call", enquiryType: "Header Call" })
            }
          >
            <Phone size={15} />
            <span>Call now</span>
          </a>
          <Action />
          {residentUser ? (
            <button
              className="signin"
              onClick={onLogout}
              title={`Signed in as ${residentUser.email} (Click to logout)`}
            >
              <UserRound size={17} />
              <span>Logout</span>
            </button>
          ) : (
            <Action type={2} style="signin">
              <UserRound size={17} />
              <span>Sign in</span>
            </Action>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { cms } = useCms();
  const { s, send, phone } = useSiteLinks();
  const { active } = current(cms.rooms);
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="spread">
            <a href="/">
              <Brand name={s.pg_name} />
            </a>
            <div className="links">
              {nav.slice(1).map((n, i) => (
                <a key={n} href={links[i + 1]}>
                  {n}
                </a>
              ))}
            </div>
            <a
              href={send}
              onClick={() =>
                trackEnquiry({
                  channel: "whatsapp",
                  enquiryType: "Footer WhatsApp",
                })
              }
            >
              <b>
                WhatsApp us <ArrowUpRight size={14} />
              </b>
            </a>
          </div>
          <div className="footcontact">
            <Action type={2} style="footlogin" />
            <a
              href={phone}
              onClick={() =>
                trackEnquiry({ channel: "call", enquiryType: "Footer Call" })
              }
            >
              +{s.phone}
            </a>
            <a
              href={"mailto:" + s.email}
              onClick={() =>
                trackEnquiry({ channel: "email", enquiryType: "Footer Email" })
              }
            >
              {s.email}
            </a>
            <Action type={0} style="accent" />
          </div>
          <div className="spread fine">
            <span>
              © {new Date().getFullYear()} {s.pg_name}
            </span>
            <span>{s.address}</span>
          </div>
          <small>{s.footer_disclaimer}</small>
        </div>
      </footer>
      <div className="mobile">
        {[House, BedDouble, Utensils, Images, MapPin, Mail].map((Icon, i) => (
          <a key={i} className={i === active ? "active" : ""} href={links[i]}>
            <Icon />
            {nav[i]}
          </a>
        ))}
      </div>
    </>
  );
}

function Block({ children, tone = "", id }) {
  return (
    <section className={"unit " + tone} id={id}>
      <div className="wrap block">{children}</div>
    </section>
  );
}

function CustomSections({ pageSlug, knownKeys }) {
  const { getCustomSections } = useCms();
  const extras = getCustomSections(pageSlug, knownKeys);
  if (!extras.length) return null;
  return extras.map((sec, idx) => (
    <Block key={sec.id || sec.section_key} tone={idx % 2 === 0 ? "soft" : ""}>
      <div className={sec.image_url ? "duo" : ""}>
        <div>
          {head(sec.eyebrow, sec.title, sec.subtitle)}
          {sec.cta_text && sec.cta_link && (
            <div className="actions">
              <a className="btn" href={sec.cta_link}>
                {sec.cta_text} <ArrowRight />
              </a>
            </div>
          )}
        </div>
        {sec.image_url && pic(sec.image_url, sec.title, "mainpic")}
      </div>
    </Block>
  ));
}

function Rail({ children, title }) {
  const ref = useRef(null),
    [pos, set] = useState(0);
  const jump = (by) => {
    const el = ref.current,
      items = el.children;
    if (!items.length) return;
    const next = items[(pos + by + items.length) % items.length];
    el.scrollTo({
      left: Math.min(
        next.offsetLeft - items[0].offsetLeft,
        ((el.scrollWidth - el.clientWidth) * Array.from(items).indexOf(next)) /
          (items.length - 1 || 1),
      ),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  return (
    <>
      <div
        className="rail"
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          set(
            Math.round(
              (el.scrollLeft * (el.children.length - 1)) /
                (el.scrollWidth - el.clientWidth || 1),
            ),
          );
        }}
      >
        {children}
      </div>
      <div className="rail-controls">
        <button aria-label={"Previous " + title} onClick={() => jump(-1)}>
          <ArrowLeft />
        </button>
        {React.Children.map(children, (_, i) => (
          <button
            aria-label={title + " " + (i + 1)}
            className={"dot " + (pos === i ? "chosen" : "")}
            onClick={() => jump(i - pos)}
          />
        ))}
        <button aria-label={"Next " + title} onClick={() => jump(1)}>
          <ArrowRight />
        </button>
      </div>
    </>
  );
}

function Cards() {
  const { cms } = useCms();
  const rooms = cms.rooms;
  return (
    <Rail title="room">
      {rooms.map((r) => (
        <article className="stay card" key={r.id}>
          <div className="room-photo">
            {r.video_url ? (
              <AutoVideo
                src={resolveMediaUrl(r.video_url)}
                poster={resolveMediaUrl(r.photos[0] || "media/" + r.id + ".jpg")}
              />
            ) : (
              pic(r.photos[0] || "media/" + r.id + ".jpg", r.title)
            )}
          </div>
          <div className="stay-body">
            <div className="spread">
              <h3>{r.title}</h3>
              <small>{r.badge || "Available"}</small>
            </div>
            <strong>{range(r)}</strong> / month
            <div className="specs">
              <span>
                <Users />
                {r.people} {r.people === 1 ? "bed" : "beds"}
              </span>
              <span>
                <BedDouble />
                Furnished
              </span>
              <span>
                <Wifi />
                Wi-Fi
              </span>
            </div>
            <div className="stay-actions">
              <Action room={r} />
              <a href={details(r)}>
                View details <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </article>
      ))}
    </Rail>
  );
}

function Plans({ room }) {
  const { cms } = useCms();
  const rooms = cms.rooms;
  const [id, set] = useState(room?.id || rooms[1]?.id || rooms[0]?.id);
  const r = rooms.find((t) => t.id === id) || rooms[0];
  if (!r) return null;
  return (
    <div id="plans">
      {!room && (
        <Tabs
          items={rooms.map((x) => x.title)}
          value={Math.max(0, rooms.indexOf(r))}
          change={(i) => set(rooms[i].id)}
        />
      )}
      <div className="pricegrid">
        <article>
          <h3>Monthly PG</h3>
          <strong>{range(r)}</strong> / bed
          {lines([
            ["Security deposit", "One month’s rent"],
            ["Room electricity", "Extra"],
            ["Meals & other facilities", "Included"],
            ["First payment", range(r, 2)],
          ])}
          <Action room={r} />
        </article>
        <article>
          <h3>Yearly hostel</h3>
          <strong>{price(cms.settings.annual_rent)}</strong> / bed
          {lines([
            ["Room type", "Double sharing"],
            ["Room electricity", "Included"],
            ["Meals & services", "Included"],
            ["Equivalent monthly rent", price(cms.settings.annual_rent / 12)],
          ])}
          <Action room={rooms[1] || r} plan="Yearly">
            Request yearly plan
          </Action>
        </article>
      </div>
    </div>
  );
}

function Grid({ items }) {
  return (
    <div className="photos">
      {items.map(([id, name, video], idx) => (
        <article key={name + idx}>
          {video ? (
            <AutoVideo
              poster={resolveMediaUrl(id)}
              src={resolveMediaUrl(video)}
            />
          ) : (
            pic(id, name)
          )}
          <span>
            {video && <Play size={14} />}
            {name}
          </span>
        </article>
      ))}
    </div>
  );
}

function Film({ r }) {
  const [i, set] = useState(0);
  const photos = r.photos?.length ? r.photos : ["media/" + r.id + ".jpg"];
  return (
    <div className="filmview">
      <div className="still">
        {pic(photos[i] || photos[0], r.title, "mainpic")}
        <span>
          {i + 1} / {photos.length}
        </span>
      </div>
      <div className="film">
        {photos.map((id, k) => (
          <button
            key={id + k}
            aria-label={"Photo " + (k + 1)}
            aria-pressed={k === i}
            onClick={() => set(k)}
          >
            {pic(id, r.title)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Room({ r }) {
  const { cms, getSection } = useCms();
  const s = cms.settings;
  const videoSec = getSection("room", "video_tour", {
    eyebrow: "Video tour",
    title: r.title + " walkthrough",
    subtitle: "See the sample room and facilities before you visit.",
  });
  const facSec = getSection("room", "included_facilities", {
    eyebrow: "Room facilities",
    title: "What’s included",
  });
  const plansSec = getSection("room", "rent_plans", {
    eyebrow: "Pricing",
    title: "Rent plans",
    subtitle:
      "Demo rates per resident. The annual option is for double sharing only.",
  });
  const specs = r.specs?.length
    ? r.specs
    : [
        ["Storage", "Personal wardrobe"],
        ["Cooling", "AC"],
        ["Washroom", "Attached"],
        ["Meals", "Unlimited veg"],
      ];

  return (
    <>
      <Block>
        <a className="back" href="/rooms">
          <ArrowLeft size={16} /> All rooms
        </a>
        <div className="duo">
          <Film r={r} />
          <div>
            {head("Boys’ hostel · " + s.area, r.title, r.description)}
            <div className="rent">
              {range(r)} <small>/ person per month</small>
            </div>
            {lines([
              [
                "Occupancy",
                r.people + (r.people === 1 ? " resident" : " residents"),
              ],
              ...specs,
            ])}
            <div className="actions">
              <Action room={r} />
              <Action type={0} room={r} style="req">
                Request call
              </Action>
            </div>
          </div>
        </div>
      </Block>
      <Block tone="soft">
        <div className="duo">
          {head(videoSec.eyebrow, videoSec.title, videoSec.subtitle)}
          <AutoVideo
            poster={resolveMediaUrl(r.photos[0] || "media/" + r.id + ".jpg")}
            src={resolveMediaUrl(r.video_url || "media/" + r.id + ".mp4")}
          />
        </div>
      </Block>
      <Block>
        {head(facSec.eyebrow, facSec.title)}
        <div className="included">
          {cms.facilities.map((f) => (
            <div key={f.id || f.name}>
              <Check />
              {f.name}
            </div>
          ))}
        </div>
        <div className="actions">
          <a href="/gallery?type=Facilities">See facility photos ↗</a>
          <a href="/location">View location ↗</a>
        </div>
      </Block>
      <Block tone="soft">
        {head(plansSec.eyebrow, plansSec.title, plansSec.subtitle)}
        <Plans room={r} />
      </Block>
      <CustomSections
        pageSlug="room"
        knownKeys={["video_tour", "included_facilities", "rent_plans"]}
      />
    </>
  );
}

function Rooms() {
  const { cms, getSection } = useCms();
  const heroSec = getSection("rooms", "rooms_hero", {
    eyebrow: "Rooms & rent",
    title: "Choose your space",
    subtitle:
      "Monthly rent per person, including vegetarian meals, Wi-Fi and housekeeping.",
  });
  const plansSec = getSection("rooms", "plans_intro", {
    eyebrow: "Monthly PG or yearly hostel",
    title: "Compare rent plans",
    subtitle: "Choose a room to check the monthly move-in cost.",
  });
  const facSec = getSection("rooms", "facilities_intro", {
    eyebrow: "Facilities",
    title: "Around the hostel",
  });
  const tourSec = getSection("rooms", "tour_intro", {
    eyebrow: "3D tour",
    title: "Explore double sharing",
  });

  return (
    <>
      <Block>
        {head(heroSec.eyebrow, heroSec.title, heroSec.subtitle)}
        <Cards />
      </Block>
      <Block tone="soft">
        {head(plansSec.eyebrow, plansSec.title, plansSec.subtitle)}
        <Plans />
      </Block>
      <Block>
        {head(facSec.eyebrow, facSec.title)}
        <Grid items={(cms.gallery.Facilities || []).slice(0, 4)} />
      </Block>
      <Block tone="soft">
        {head(tourSec.eyebrow, tourSec.title)}
        <RoomTour />
      </Block>
      <CustomSections
        pageSlug="rooms"
        knownKeys={[
          "rooms_hero",
          "plans_intro",
          "facilities_intro",
          "tour_intro",
        ]}
      />
      <Block>
        <Quick />
      </Block>
    </>
  );
}

function Quick() {
  const { s, send, phone, mapLink } = useSiteLinks();
  return (
    <div className="quick">
      <a
        href={phone}
        onClick={() =>
          trackEnquiry({ channel: "call", enquiryType: "Quick Call Button" })
        }
      >
        <Phone />
        {s.phone ? "Call now" : "Request a call"}
      </a>
      <a
        href={send}
        onClick={() =>
          trackEnquiry({
            channel: "whatsapp",
            enquiryType: "Quick WhatsApp Button",
          })
        }
      >
        <MessageCircle />
        WhatsApp
      </a>
      <a href={mapLink} target="_blank" rel="noreferrer">
        <Navigation />
        Directions
      </a>
      <Action style="quickvisit">
        <CalendarDays />
        Book a seat
      </Action>
    </div>
  );
}

function Nearby({ compact = false }) {
  const { cms, getSection } = useCms();
  const data = cms.places;
  const nearSec = getSection("home", "nearby_intro", {
    eyebrow: "Around " + cms.settings.area,
    title: "Nearby colleges, metro & daily essentials",
    cta_text: "All places",
  });
  const [category, filter] = useState(0),
    [search, find] = useState(""),
    [limit, more] = useState(6);

  const normal = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const results = data.filter(
    (p) =>
      (!category || p.category === categories[category - 1]) &&
      normal(p.name + p.area + p.category).includes(normal(search)),
  );
  const icons = [GraduationCap, TrainFront, ShoppingBag, House];

  return (
    <div className="nearby">
      <div className="near-head">
        <div>
          {label(nearSec.eyebrow)}
          <h2>{nearSec.title}</h2>
        </div>
        {compact ? (
          <a href="/location">
            {nearSec.cta_text || "All places"} <ArrowUpRight size={17} />
          </a>
        ) : null}
      </div>
      <div className="searchfield">
        <Search size={19} />
        <input
          type="search"
          aria-label="Search places"
          placeholder="Search your college, metro or market"
          value={search}
          onChange={(e) => {
            find(e.target.value);
            more(6);
          }}
        />
      </div>
      <Tabs
        items={["All", ...categories].map(
          (c, k) => c + " " + data.filter((p) => !k || p.category === c).length,
        )}
        value={category}
        change={(i) => {
          filter(i);
          more(6);
        }}
      />
      <div className={"near-grid " + (compact ? "reel" : "")}>
        {results.slice(0, compact ? 4 : limit).map((p, i) => {
          const k = categories.indexOf(p.category),
            Icon = icons[k] || GraduationCap;
          return (
            <a
              className="spot"
              key={p.name + i}
              href={directions(p)}
              target="_blank"
              rel="noreferrer"
            >
              <div>
                <small>
                  <Icon size={15} />
                  {p.category}
                </small>
                <h3>{p.name}</h3>
                <p>{p.area}</p>
                <b>
                  {p.km != null ? p.km + " km · " : ""}
                  {p.minutes != null
                    ? p.minutes + " min · "
                    : ""}Directions <ArrowUpRight size={16} />
                </b>
              </div>
            </a>
          );
        })}
      </div>
      {!results.length && (
        <p>
          No match.{" "}
          <a
            className="accent"
            target="_blank"
            rel="noreferrer"
            href={directions({
              name: search || "Colleges",
              area: "Greater Noida",
            })}
          >
            Search on Google Maps ↗
          </a>
        </p>
      )}
      {!compact && limit < results.length && (
        <button className="req more" onClick={() => more(limit + 6)}>
          Show more places
        </button>
      )}
      {!compact && (
        <p className="fine">
          Open directions for the current route and travel time.
        </p>
      )}
    </div>
  );
}

function Find() {
  const { getSection } = useCms();
  const { s, mapLink } = useSiteLinks();
  const locSec = getSection("home", "location_intro", {
    eyebrow: "Our address",
    title: "Avyan in Alpha II",
    subtitle: s.address,
    extra_data: { landmark: "G Block, Alpha II" },
  });
  return (
    <div className="duo locate">
      <MapPanel />
      <div>
        {head(locSec.eyebrow, locSec.title, locSec.subtitle || s.address)}
        {lines([
          ["Landmark", locSec.extra_data?.landmark || "G Block, Alpha II"],
          ["Visits", s.hours],
        ])}
        <div className="actions">
          <a className="btn" target="_blank" rel="noreferrer" href={mapLink}>
            {locSec.cta_text || "Google Maps"} <Navigation size={17} />
          </a>
          <a href="/location#nearby">Nearby places ↗</a>
        </div>
      </div>
    </div>
  );
}

function Location() {
  return (
    <>
      <Block>
        <Find />
      </Block>
      <Block tone="soft" id="nearby">
        <Nearby />
      </Block>
      <CustomSections pageSlug="location" knownKeys={[]} />
      <Block>
        <Quick />
      </Block>
    </>
  );
}

function FAQ() {
  const { cms, getSection } = useCms();
  const faqSec = getSection("home", "faq_intro", {
    eyebrow: "Common questions",
    title: "Frequently asked questions",
    cta_text: "Ask a question",
    cta_link: "/contact#enquire",
  });
  return (
    <div className="duo answers">
      <div>
        {head(faqSec.eyebrow, faqSec.title)}
        <a className="accent" href={faqSec.cta_link || "/contact#enquire"}>
          {faqSec.cta_text || "Ask a question"} ↗
        </a>
      </div>
      <div>
        {cms.faqs.map((f) => (
          <details key={f.id || f.question}>
            <summary className="spread">
              {f.question}
              <Plus size={19} />
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function Home() {
  const { getSection } = useCms();
  const roomsSec = getSection("home", "rooms_intro", {
    eyebrow: "Rooms & rent",
    title: "Choose your space",
    subtitle: "Per person, with Wi-Fi and three vegetarian meals.",
    cta_text: "All rooms",
    cta_link: "/rooms",
  });
  const settleSec = getSection("home", "settle_in", {
    eyebrow: "Welcome to Avyan",
    title: "A place to settle in",
    subtitle:
      "Avyan Resident PG & Hostel is in Alpha II, Greater Noida. Stay close to college or work, with a furnished room ready when you arrive.",
    image_url: "media/lounge.jpg",
    extra_data: {
      highlights: [
        {
          title: "Move in with less",
          desc: "Your bed, study space and storage are ready.",
        },
        {
          title: "Meet your neighbours",
          desc: "Share meals and unwind in the common lounge.",
        },
      ],
      shortcuts: [
        { img: "media/students.jpg", title: "For students", link: "/rooms" },
        {
          img: "media/professional.jpg",
          title: "For working men",
          link: "/rooms#plans",
        },
        {
          img: "media/lunch.jpg",
          title: "Vegetarian meals",
          link: "/dining",
        },
        {
          img: "media/laundry.jpg",
          title: "PG facilities",
          link: "/gallery?type=Facilities",
        },
      ],
    },
  });
  const highlights = settleSec.extra_data?.highlights || [];
  const shortcuts = settleSec.extra_data?.shortcuts || [];

  return (
    <>
      <Hero />
      <Block tone="soft">
        <div className="near-head">
          <div>
            {label(roomsSec.eyebrow)}
            <h2>{roomsSec.title}</h2>
          </div>
          <a href={roomsSec.cta_link || "/rooms"}>
            {roomsSec.cta_text || "All rooms"} <ArrowUpRight size={16} />
          </a>
        </div>
        <p className="caption">{roomsSec.subtitle}</p>
        <Cards />
      </Block>
      <Block>
        <Find />
      </Block>
      <Block tone="soft">
        <div className="duo settle">
          <div>
            {head(settleSec.eyebrow, settleSec.title, settleSec.subtitle)}
            {list(
              highlights.map((h, idx) => [
                h.title,
                h.desc,
                idx === 0 ? KeyRound : Users,
              ]),
            )}
          </div>
          {pic(settleSec.image_url || "media/lounge.jpg", "Common lounge", "mainpic")}
        </div>
        <div className="shortcuts">
          {shortcuts.map((sc, idx) => (
            <a key={sc.title + idx} href={sc.link}>
              {pic(sc.img)}
              <b>{sc.title}</b>
              <ChevronRight />
            </a>
          ))}
        </div>
      </Block>
      <Block>
        <FAQ />
      </Block>
      <Block tone="soft">
        <Nearby compact />
      </Block>
      <CustomSections
        pageSlug="home"
        knownKeys={[
          "rooms_intro",
          "location_intro",
          "settle_in",
          "faq_intro",
          "nearby_intro",
        ]}
      />
      <Block>
        <Quick />
      </Block>
    </>
  );
}

function Dining() {
  const { cms, getSection } = useCms();
  const heroSec = getSection("dining", "dining_hero", {
    eyebrow: "Dining at Avyan",
    title: "Three meals, every day",
    subtitle:
      "Unlimited vegetarian servings at breakfast, lunch and dinner. Included in both rent plans.",
    extra_data: {
      meals: [
        { img: "media/breakfast.jpg", name: "Breakfast", time: "7 – 9 AM" },
        { img: "media/lunch.jpg", name: "Lunch", time: "12 – 2 PM" },
        { img: "media/dinner.jpg", name: "Dinner", time: "7 – 9 PM" },
      ],
    },
  });
  const menuSec = getSection("dining", "weekly_menu", {
    eyebrow: "Sample weekly menu",
    title: "On your plate",
    image_url: "media/meal.jpg",
  });
  const lunchSec = getSection("dining", "college_lunch", {
    eyebrow: "College food service",
    title: "Lunch for college",
    subtitle:
      "Have afternoon classes? Ask the dining team for a packed vegetarian lunch before breakfast. Confirm pickup timing and dietary needs in advance.",
    image_url: "media/students.jpg",
    cta_text: "Ask about lunch",
    cta_link: "/contact#enquire",
  });
  const galSec = getSection("dining", "dining_gallery", {
    eyebrow: "Dining gallery",
    title: "Food & dining",
  });
  const mealCards = heroSec.extra_data?.meals || [];

  return (
    <>
      <Block>
        {head(heroSec.eyebrow, heroSec.title, heroSec.subtitle)}
        <div className="foodrow">
          {mealCards.map((m, idx) => (
            <article key={m.name + idx}>
              {pic(m.img, m.name)}
              <div>
                <small>
                  <Leaf size={15} /> Veg · Unlimited
                </small>
                <h3>{m.name}</h3>
                {m.time}
              </div>
            </article>
          ))}
        </div>
      </Block>
      <Block tone="soft">
        <div className="duo">
          <div>
            {head(menuSec.eyebrow, menuSec.title)}
            <div className="days">
              <Meals />
            </div>
          </div>
          {pic(menuSec.image_url || "media/meal.jpg", "Paneer curry", "mainpic")}
        </div>
      </Block>
      <Block>
        <div className="duo">
          {pic(
            lunchSec.image_url || "media/students.jpg",
            "College lunch break",
            "mainpic",
          )}
          <div>
            {head(lunchSec.eyebrow, lunchSec.title, lunchSec.subtitle)}
            <a className="btn" href={lunchSec.cta_link || "/contact#enquire"}>
              {lunchSec.cta_text || "Ask about lunch"} <ArrowRight />
            </a>
          </div>
        </div>
      </Block>
      <Block tone="soft">
        {head(galSec.eyebrow, galSec.title)}
        <Grid items={cms.gallery.Dining || []} />
      </Block>
      <CustomSections
        pageSlug="dining"
        knownKeys={[
          "dining_hero",
          "weekly_menu",
          "college_lunch",
          "dining_gallery",
        ]}
      />
      <Block>
        <Quick />
      </Block>
    </>
  );
}

function Gallery() {
  const { cms, getSection } = useCms();
  const { query } = current(cms.rooms);
  const heroSec = getSection("gallery", "gallery_hero", {
    eyebrow: "Photos & videos",
    title: "Inside Avyan",
    subtitle: "Room tours play silently as you scroll.",
  });
  const tourSec = getSection("gallery", "gallery_tour", {
    eyebrow: "Interactive 3D",
    title: "Explore the twin room",
  });
  const cats = ["All", ...Object.keys(cms.gallery)];
  const [i, set] = useState(Math.max(0, cats.indexOf(query.get("type"))));
  return (
    <>
      <Block>
        {head(heroSec.eyebrow, heroSec.title, heroSec.subtitle)}
        <Tabs items={cats} value={i} change={set} />
        <Grid
          key={i}
          items={i ? cms.gallery[cats[i]] || [] : Object.values(cms.gallery).flat()}
        />
      </Block>
      <Block tone="soft">
        {head(tourSec.eyebrow, tourSec.title)}
        <RoomTour />
      </Block>
      <CustomSections
        pageSlug="gallery"
        knownKeys={["gallery_hero", "gallery_tour"]}
      />
      <Block>
        <Quick />
      </Block>
    </>
  );
}

function Contact() {
  const { getSection } = useCms();
  const { s, send, phone, mapLink } = useSiteLinks();
  const heroSec = getSection("contact", "contact_hero", {
    eyebrow: "Avyan · Boys’ PG & Hostel",
    title: "Get in touch",
    subtitle: "Ask about a vacant bed, rent or a visit.",
  });
  return (
    <>
      <Block>
        <div className="duo contact-main">
          <div>
            {head(heroSec.eyebrow, heroSec.title, heroSec.subtitle)}
            {[
              [Phone, "Phone", "+" + s.phone, phone, "call"],
              [MessageCircle, "WhatsApp", "+" + s.phone, send, "whatsapp"],
              [
                Instagram,
                "Instagram",
                "@avyan_residency_pg_hostel",
                s.instagram,
                null,
              ],
              [Mail, "Email", s.email, "mailto:" + s.email, "email"],
              [MapPin, "Address", s.address, mapLink, null],
              [Clock, "Visiting hours", s.hours, "/location", null],
            ].map(([Icon, name, text, url, channel]) => (
              <a
                key={name}
                className="item"
                href={url}
                onClick={() => {
                  if (channel) {
                    trackEnquiry({
                      channel,
                      enquiryType: "Contact Page " + name,
                    });
                  }
                }}
              >
                <Icon />
                <div>
                  <b>{name}</b>
                  <p>{text}</p>
                </div>
              </a>
            ))}
          </div>
          <div className="sheet" id="enquire">
            <h3>Quick enquiry</h3>
            <Form />
          </div>
        </div>
      </Block>
      <CustomSections pageSlug="contact" knownKeys={["contact_hero"]} />
      <Block tone="soft">
        <Quick />
      </Block>
      <Block>
        <FAQ />
      </Block>
    </>
  );
}

function useSecurityLock() {
  useEffect(() => {
    const onContext = (e) => {
      if (!e.target.closest("input, textarea")) e.preventDefault();
    };
    const onKeyDown = (e) => {
      const k = (e.key || "").toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      if (
        k === "f12" ||
        (ctrl && (k === "u" || k === "s")) ||
        (ctrl && e.shiftKey && (k === "i" || k === "j" || k === "c")) ||
        (ctrl && (k === "+" || k === "-" || k === "=" || k === "0"))
      ) {
        e.preventDefault();
        return false;
      }
    };
    const onWheel = (e) => {
      if (e.ctrlKey) e.preventDefault();
    };
    document.addEventListener("contextmenu", onContext);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);
}

function App() {
  const { cms } = useCms();
  const { slug, active, selected } = current(cms.rooms);
  const [request, open] = useState(null);
  const [residentUser, setResidentUser] = useState(null);

  const isDevAdmin = location.pathname
    .replace(/\/+$/, "")
    .endsWith("/devadmin");

  const isPrivacy = location.pathname
    .replace(/\/+$/, "")
    .endsWith("/privacy");

  useEffect(() => {
    const syncUser = async (session) => {
      const u = session?.user;
      if (u && u.email && u.email.toLowerCase() !== "avyanpg@gmail.com") {
        setResidentUser(u);
        open((prev) => (prev?.type === 2 ? null : prev));
        try {
          await supabase.from("resident_users").upsert(
            {
              email: u.email.toLowerCase(),
              full_name: u.user_metadata?.full_name || "",
              provider: u.app_metadata?.provider || "email",
              last_login_at: new Date().toISOString(),
            },
            { onConflict: "email" },
          );
        } catch {
          // Non-blocking
        }
      } else {
        setResidentUser(null);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => syncUser(session));
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) =>
      syncUser(session),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  // Sign-in reminder popup every 4.5 minutes if user is not logged in (dismissible with X)
  useEffect(() => {
    if (
      isDevAdmin ||
      residentUser ||
      location.hash.includes("access_token") ||
      location.search.includes("code=")
    )
      return;
    const INTERVAL_MS = 4.5 * 60 * 1000;
    const KEY = "avyan_signin_last_shown";
    try {
      if (!localStorage.getItem(KEY)) {
        localStorage.setItem(KEY, String(Date.now()));
      }
    } catch {}

    const checkPopup = () => {
      try {
        const last = Number(localStorage.getItem(KEY) || 0);
        if (Date.now() - last >= INTERVAL_MS) {
          localStorage.setItem(KEY, String(Date.now()));
          open((prev) => prev || { type: 2 });
        }
      } catch {}
    };

    const timer = setInterval(checkPopup, 15000);
    return () => clearInterval(timer);
  }, [isDevAdmin, residentUser]);

  useSecurityLock();
  useTilt();
  useEffect(() => {
    if (isDevAdmin) return;
    document.title =
      (slug === "room" ? selected?.title || "Room" : nav[active]) +
      " | " +
      cms.settings.pg_name +
      " | " +
      cms.settings.area;
    const target = location.hash.slice(1);
    if (target)
      requestAnimationFrame(() =>
        document
          .getElementById(target)
          ?.scrollIntoView({ behavior: "instant" }),
      );
  }, [cms.settings.pg_name, cms.settings.area, isDevAdmin]);

  if (isPrivacy) {
    return (
      <div className="page p0">
        <Header
          residentUser={residentUser}
          onLogout={async () => {
            await supabase.auth.signOut();
            setResidentUser(null);
          }}
        />
        <main>
          <Block>
            {head("Privacy Policy", cms.settings.pg_name)}
            <p>
              We collect only the contact and sign-in details you voluntarily
              provide (such as your name, email address, and phone number) to
              respond to room enquiries, manage resident access, and improve
              website experience.
            </p>
            <p>
              We do not sell or share your personal information with third
              parties. To request deletion of your data, email{" "}
              <a href={"mailto:" + cms.settings.email}>{cms.settings.email}</a>.
            </p>
          </Block>
        </main>
        <Footer />
      </div>
    );
  }

  if (isDevAdmin) {
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}>
        <AdminApp
          onExit={() => {
            history.pushState(null, "", "/");
            window.dispatchEvent(new PopStateEvent("popstate"));
          }}
        />
      </Suspense>
    );
  }

  const Pages = [Home, Rooms, Dining, Gallery, Location, Contact],
    Content = Pages[active];
  return (
    <Requests.Provider value={open}>
      <div className={"page p" + [0, 1, 3, 4, 5, 6][active]}>
        <Header
          residentUser={residentUser}
          onLogout={async () => {
            await supabase.auth.signOut();
            setResidentUser(null);
          }}
        />
        <main>
          {slug === "room" && selected ? <Room r={selected} /> : <Content />}
        </main>
        <Footer />
        <Social />
        {request && (
          <Modal title={actions[request.type]} close={() => open(null)}>
            <Form {...request} onClose={() => open(null)} />
          </Modal>
        )}
      </div>
    </Requests.Provider>
  );
}

createRoot(document.getElementById("root")).render(
  <CmsProvider>
    <Router App={App} />
  </CmsProvider>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("./sw.js").catch(() => {}),
  );
