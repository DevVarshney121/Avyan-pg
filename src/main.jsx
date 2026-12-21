import { Social, Whats, AutoVideo, Router, MapPanel } from "./Experience";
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
  Snowflake,
  Sparkles,
  WashingMachine,
  Zap,
  Cctv,
  Droplets,
  Plus,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  Expand,
  Rotate3D,
  TrainFront,
  GraduationCap,
  ShoppingBag,
  Sun,
  Sunset,
  Coffee,
  ShieldCheck,
  KeyRound,
  BookOpen,
} from "lucide-react";

import "./style.css";
import "./pages.css";
import "./night.css";
import "./hostel.css";
import "./upgrade.css";
import { pg } from "./property";
const price = (n) => "₹" + n.toLocaleString("en-IN");
const brand = (
  <div className="brand">
    Avyan<span>Resident PG & Hostel</span>
  </div>
);
const label = (t) => <div className="eyebrow">{t}</div>;
const head = (a, b, c) => (
  <div className="heading2">
    {label(a)}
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
const mapLink = pg.map;
function Hero() {
  const turn = useRef(null);
  const [motion, move] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <section id="Home">
      <div className="hero wrap">
        <div className="pitch">
          <a className="eyebrow" href={"location.html"}>
            <MapPin size={17} />
            {pg.area}
          </a>
          <h1>
            LIVE EASY.<span>FEEL AT HOME.</span>
          </h1>
          <p>
            Boys’ PG from{" "}
            <b>{price(Math.min(...rooms.map((r) => r.rent)))}/month</b> with
            unlimited vegetarian meals, Wi-Fi and housekeeping.
          </p>
          <div className="actions">
            <a className="btn" href={"rooms.html"}>
              Explore rooms <ArrowRight />
            </a>
            <a className="callhero" href={phone}>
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
          <a className="float rate" href="room.html?id=twin">
            <BedDouble />
            <div>
              <small>Double sharing</small>
              <strong>
                {price(rooms[1].rent)}
                <span> / mo</span>
              </strong>
            </div>
          </a>
          <a className="float photo-link" href="gallery.html">
            <img src="media/twin.jpg" alt="Twin bedroom" />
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
  const [i, set] = useState(0);
  return (
    <>
      <Tabs
        items={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
        value={i}
        change={set}
      />
      {lines(
        ["Breakfast", "Lunch", "Dinner"].map((m, k) => [m, pg.menu[i][k]]),
      )}
    </>
  );
}
const Tour = lazy(() => import("./Tour"));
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

import { places, categories, getPlaces, directions } from "./nearby";
const rooms = pg.rooms;
const nav = ["Home", "Rooms", "Dining", "Gallery", "Location", "Contact"];
const links = nav.map((n, i) => (i ? n.toLowerCase() + ".html" : "./"));
function current() {
  const slug = location.pathname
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
  const selected = rooms.find((r) => r.id === query.get("id")) || rooms[1];
  return { slug, active, selected, query };
}
const range = (r, x = 1) => price(r.rent * x) + "–" + price(r.high * x);
const pic = (id, alt = "", style = "") => (
  <img
    className={style}
    loading="lazy"
    src={"media/" + id + ".jpg"}
    alt={alt}
  />
);
const details = (r) => "room.html?id=" + r.id;
const wa = (text) =>
  "https://wa.me/" + pg.phone + "?text=" + encodeURIComponent(text);
const send = pg.phone
  ? wa("Hi Avyan, are beds available?")
  : "contact.html#enquire";
const phone = pg.phone ? "tel:+" + pg.phone : "contact.html#enquire";
const actions = ["Request call", "Book a seat", "Sign in"];
const Requests = React.createContext(null);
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
function Form({ type = 3, room, plan }) {
  const [choice, choose] = useState(room?.id || ""),
    [term, select] = useState(plan || "Monthly"),
    [state, status] = useState("");
  const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  if (type === 2)
    return (
      <p>
        Resident sign-in is coming soon. You can enquire without an account.
      </p>
    );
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
    const message = [
      "Hi Avyan, " + subject,
      "Name: " + data.get("name").trim(),
      "Mobile: " + data.get("mobile"),
      "Room: " + roomName,
      choice && "Plan: " + term,
      data.get("date") && "Move-in: " + data.get("date"),
      data.get("note"),
    ]
      .filter(Boolean)
      .join("\n");
    if (e.nativeEvent.submitter?.value === "whatsapp") {
      window.location.assign(wa(message));
      return;
    }
    data.set("subject", "Avyan PG · " + subject);
    data.set("room", roomName);
    data.set("plan", choice ? term : "Undecided");
    data.set("message", message);
    status("sending");
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(pg.endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
        signal: controller.signal,
      });
      status(res.ok ? "ok" : "error");
    } catch {
      status("error");
    } finally {
      clearTimeout(timer);
    }
  }
  return (
    <form
      className="shortform"
      method="post"
      action={pg.endpoint}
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
function Header() {
  const { slug, active, selected, query } = current();
  return (
    <header className={active ? "solid" : ""}>
      <div className="wrap spread">
        <a href="./">{brand}</a>
        <nav>
          {nav.map((n, i) => (
            <a key={n} className={i === active ? "active" : ""} href={links[i]}>
              {n}
            </a>
          ))}
        </nav>
        <div className="toolsbar">
          <a className="req" href={phone} aria-label="Call 70885 65919">
            <Phone size={15} />
            <span>Call now</span>
          </a>
          <Action />
          <Action type={2} style="signin">
            <UserRound size={17} />
            <span>Sign in</span>
          </Action>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  const { slug, active, selected, query } = current();
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="spread">
            <a href="./">{brand}</a>
            <div className="links">
              {nav.slice(1).map((n, i) => (
                <a key={n} href={links[i + 1]}>
                  {n}
                </a>
              ))}
            </div>
            <a href={send}>
              <b>
                WhatsApp us <ArrowUpRight size={14} />
              </b>
            </a>
          </div>
          <div className="footcontact">
            <Action type={2} style="footlogin" />
            <a href={phone}>+91 70885 65919</a>
            <a href={"mailto:" + pg.email}>{pg.email}</a>
            <Action type={0} style="accent" />
          </div>
          <div className="spread fine">
            <span>
              © {new Date().getFullYear()} {pg.name}
            </span>
            <span>{pg.address}</span>
          </div>
          <small>
            Demo photos and rates. Confirm availability and facilities before
            booking.
          </small>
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
function Rail({ children, title }) {
  const ref = useRef(null),
    [pos, set] = useState(0);
  const jump = (by) => {
    const el = ref.current,
      items = el.children;
    const next = items[(pos + by + items.length) % items.length];
    el.scrollTo({
      left: Math.min(
        next.offsetLeft - items[0].offsetLeft,
        ((el.scrollWidth - el.clientWidth) * Array.from(items).indexOf(next)) /
          (items.length - 1),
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
  return (
    <Rail title="room">
      {rooms.map((r) => (
        <article className="stay card" key={r.id}>
          <div className="room-photo">
            <AutoVideo
              src={"media/" + r.id + ".mp4"}
              poster={"media/" + r.photos[0] + ".jpg"}
            />
          </div>
          <div className="stay-body">
            <div className="spread">
              <h3>{r.title}</h3>
              <small>Demo</small>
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
  const [id, set] = useState(room?.id || "twin"),
    r = rooms.find((t) => t.id === id);
  return (
    <div id="plans">
      {!room && (
        <Tabs
          items={rooms.map((x) => x.title)}
          value={rooms.indexOf(r)}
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
          <strong>{price(pg.annual)}</strong> / bed
          {lines([
            ["Room type", "Double sharing"],
            ["Room electricity", "Included"],
            ["Meals & services", "Included"],
            ["Equivalent monthly rent", price(pg.annual / 12)],
          ])}
          <Action room={rooms[1]} plan="Yearly">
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
      {items.map(([id, name, video]) => (
        <article key={name}>
          {video ? (
            <AutoVideo poster={"media/" + id + ".jpg"} src={"media/" + video} />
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
  return (
    <div className="filmview">
      <div className="still">
        {pic(r.photos[i], r.title, "mainpic")}
        <span>
          {i + 1} / {r.photos.length}
        </span>
      </div>
      <div className="film">
        {r.photos.map((id, k) => (
          <button
            key={id}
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
  return (
    <>
      <Block>
        <a className="back" href="rooms.html">
          <ArrowLeft size={16} /> All rooms
        </a>
        <div className="duo">
          <Film r={r} />
          <div>
            {head("Boys’ hostel · Alpha II", r.title, r.description)}
            <div className="rent">
              {range(r)} <small>/ person per month</small>
            </div>
            {lines([
              [
                "Occupancy",
                r.people + (r.people === 1 ? " resident" : " residents"),
              ],
              ["Storage", "Personal wardrobe"],
              ["Cooling", "AC"],
              ["Washroom", "Attached"],
              ["Meals", "Unlimited veg"],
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
          {head(
            "Video tour",
            r.title + " walkthrough",
            "See the sample room and facilities before you visit.",
          )}
          <AutoVideo
            poster={"media/" + r.photos[0] + ".jpg"}
            src={"media/" + r.id + ".mp4"}
          />
        </div>
      </Block>
      <Block>
        {head("Room facilities", "What’s included")}
        <div className="included">
          {pg.facilities.map((f) => (
            <div key={f}>
              <Check />
              {f}
            </div>
          ))}
        </div>
        <div className="actions">
          <a href="gallery.html?type=Facilities">See facility photos ↗</a>
          <a href="location.html">View location ↗</a>
        </div>
      </Block>
      <Block tone="soft">
        {head(
          "Pricing",
          "Rent plans",
          "Demo rates per resident. The annual option is for double sharing only.",
        )}
        <Plans room={r} />
      </Block>
    </>
  );
}
function Rooms() {
  return (
    <>
      <Block>
        {head(
          "Rooms & rent",
          "Choose your space",
          "Monthly rent per person, including vegetarian meals, Wi-Fi and housekeeping.",
        )}
        <Cards />
      </Block>
      <Block tone="soft">
        {head(
          "Monthly PG or yearly hostel",
          "Compare rent plans",
          "Choose a room to check the monthly move-in cost.",
        )}
        <Plans />
      </Block>
      <Block>
        {head("Facilities", "Around the hostel")}
        <Grid items={pg.gallery.Facilities.slice(0, 4)} />
      </Block>
      <Block tone="soft">
        {head("3D tour", "Explore double sharing")}
        <RoomTour />
      </Block>
      <Block>
        <Quick />
      </Block>
    </>
  );
}
function Quick() {
  return (
    <div className="quick">
      <a href={phone}>
        <Phone />
        {pg.phone ? "Call now" : "Request a call"}
      </a>
      <a href={send}>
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
  const [data, set] = useState(places),
    [category, filter] = useState(0),
    [search, find] = useState(""),
    [limit, more] = useState(6),
    [failed, fail] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), 7000);
    getPlaces(ctrl.signal)
      .then(set)
      .catch(() => fail(true))
      .finally(() => clearTimeout(id));
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, []);
  const normal = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const results = data.filter(
    (p) =>
      (!category || p.category === categories[category - 1]) &&
      normal(p.name + p.area + p.category).includes(normal(search)),
  );
  const icons = [GraduationCap, TrainFront, ShoppingBag, House];
  const cover = ["campus", "metro", "market", "health"];
  return (
    <div className="nearby">
      <div className="near-head">
        <div>
          {label("Around Alpha II, Greater Noida")}
          <h2>Nearby colleges, metro &amp; daily essentials</h2>
        </div>
        {compact ? (
          <a href="location.html">
            All places <ArrowUpRight size={17} />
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
      {failed && (
        <small>
          Showing saved landmarks while live information is unavailable.
        </small>
      )}
      <div className={"near-grid " + (compact ? "reel" : "")}>
        {results.slice(0, compact ? 4 : limit).map((p, i) => {
          const k = categories.indexOf(p.category),
            Icon = icons[k];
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
  return (
    <div className="duo locate">
      <MapPanel />
      <div>
        {head("Our address", "Avyan in Alpha II", pg.address)}
        {lines([
          ["Landmark", "G Block, Alpha II"],
          ["Visits", pg.hours],
        ])}
        <div className="actions">
          <a className="btn" target="_blank" rel="noreferrer" href={mapLink}>
            Google Maps <Navigation size={17} />
          </a>
          <a href="location.html#nearby">Nearby places ↗</a>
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
      <Block>
        <Quick />
      </Block>
    </>
  );
}
function FAQ() {
  return (
    <div className="duo answers">
      <div>
        {head("Common questions", "Frequently asked questions")}
        <a className="accent" href="contact.html#enquire">
          Ask a question ↗
        </a>
      </div>
      <div>
        {[
          [
            "What room types are available?",
            "Single rooms, double sharing and triple sharing are available for boys. Contact us to check vacancies.",
          ],
          [
            "Is food included in the rent?",
            "Yes. Breakfast, lunch and dinner are vegetarian, with unlimited servings. Ask about a packed lunch for college.",
          ],
          [
            "How can I book a room?",
            "Select Book a seat, choose your room and send your request. The manager will confirm your rate and availability.",
          ],
          ["Where is Avyan Resident PG & Hostel?", pg.address],
          [
            "Is electricity included?",
            "Monthly PG rent excludes room electricity. The yearly double-sharing hostel plan includes electricity and services.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary className="spread">
              {q}
              <Plus size={19} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
function Home() {
  return (
    <>
      <Hero />
      <Block tone="soft">
        <div className="near-head">
          <div>
            {label("Rooms & rent")}
            <h2>Choose your space</h2>
          </div>
          <a href="rooms.html">
            All rooms <ArrowUpRight size={16} />
          </a>
        </div>
        <p className="caption">
          Per person, with Wi-Fi and three vegetarian meals.
        </p>
        <Cards />
      </Block>
      <Block>
        <Find />
      </Block>
      <Block tone="soft">
        <div className="duo settle">
          <div>
            {head(
              "Welcome to Avyan",
              "A place to settle in",
              "Avyan Resident PG & Hostel is in Alpha II, Greater Noida. Stay close to college or work, with a furnished room ready when you arrive.",
            )}
            {list([
              [
                "Move in with less",
                "Your bed, study space and storage are ready.",
                KeyRound,
              ],
              [
                "Meet your neighbours",
                "Share meals and unwind in the common lounge.",
                Users,
              ],
            ])}
          </div>
          {pic("lounge", "Common lounge", "mainpic")}
        </div>
        <div className="shortcuts">
          {[
            ["students", "For students", "rooms.html"],
            ["professional", "For working men", "rooms.html#plans"],
            ["lunch", "Vegetarian meals", "dining.html"],
            ["laundry", "PG facilities", "gallery.html?type=Facilities"],
          ].map(([id, title, path]) => (
            <a key={id} href={path}>
              {pic(id)}
              <b>{title}</b>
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
      <Block>
        <Quick />
      </Block>
    </>
  );
}
function Dining() {
  return (
    <>
      <Block>
        {head(
          "Dining at Avyan",
          "Three meals, every day",
          "Unlimited vegetarian servings at breakfast, lunch and dinner. Included in both rent plans.",
        )}
        <div className="foodrow">
          {[
            ["breakfast", "Breakfast", "7 – 9 AM"],
            ["lunch", "Lunch", "12 – 2 PM"],
            ["dinner", "Dinner", "7 – 9 PM"],
          ].map(([id, name, time]) => (
            <article key={id}>
              {pic(id, name)}
              <div>
                <small>
                  <Leaf size={15} /> Veg · Unlimited
                </small>
                <h3>{name}</h3>
                {time}
              </div>
            </article>
          ))}
        </div>
      </Block>
      <Block tone="soft">
        <div className="duo">
          <div>
            {head("Sample weekly menu", "On your plate")}
            <div className="days">
              <Meals />
            </div>
          </div>
          {pic("meal", "Paneer curry", "mainpic")}
        </div>
      </Block>
      <Block>
        <div className="duo">
          {pic("students", "College lunch break", "mainpic")}
          <div>
            {head(
              "College food service",
              "Lunch for college",
              "Have afternoon classes? Ask the dining team for a packed vegetarian lunch before breakfast. Confirm pickup timing and dietary needs in advance.",
            )}
            <a className="btn" href="contact.html#enquire">
              Ask about lunch <ArrowRight />
            </a>
          </div>
        </div>
      </Block>
      <Block tone="soft">
        {head("Dining gallery", "Food & dining")}
        <Grid items={pg.gallery.Dining} />
      </Block>
      <Block>
        <Quick />
      </Block>
    </>
  );
}
function Gallery() {
  const { slug, active, selected, query } = current();
  const cats = ["All", ...Object.keys(pg.gallery)];
  const [i, set] = useState(Math.max(0, cats.indexOf(query.get("type"))));
  return (
    <>
      <Block>
        {head(
          "Photos & videos",
          "Inside Avyan",
          "Room tours play silently as you scroll.",
        )}
        <Tabs items={cats} value={i} change={set} />
        <Grid
          key={i}
          items={i ? pg.gallery[cats[i]] : Object.values(pg.gallery).flat()}
        />
      </Block>
      <Block tone="soft">
        {head("Interactive 3D", "Explore the twin room")}
        <RoomTour />
      </Block>
      <Block>
        <Quick />
      </Block>
    </>
  );
}
function Contact() {
  return (
    <>
      <Block>
        <div className="duo contact-main">
          <div>
            {head(
              "Avyan · Boys’ PG & Hostel",
              "Get in touch",
              "Ask about a vacant bed, rent or a visit.",
            )}
            {[
              [Phone, "Phone", "+91 70885 65919", phone],
              [MessageCircle, "WhatsApp", "+91 70885 65919", send],
              [
                Instagram,
                "Instagram",
                "@avyan_residency_pg_hostel",
                pg.instagram,
              ],
              [Mail, "Email", pg.email, "mailto:" + pg.email],
              [MapPin, "Address", pg.address, mapLink],
              [Clock, "Visiting hours", pg.hours, "location.html"],
            ].map(([Icon, name, text, url]) => (
              <a key={name} className="item" href={url}>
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
      <Block tone="soft">
        <Quick />
      </Block>
      <Block>
        <FAQ />
      </Block>
    </>
  );
}
function App() {
  const { slug, active, selected, query } = current();
  const [request, open] = useState(null);
  useTilt();
  useEffect(() => {
    document.title =
      (slug === "room" ? selected.title : nav[active]) +
      " | " +
      pg.name +
      " | Alpha II";
    const target = location.hash.slice(1);
    if (target)
      requestAnimationFrame(() =>
        document
          .getElementById(target)
          ?.scrollIntoView({ behavior: "instant" }),
      );
  }, []);
  const Pages = [Home, Rooms, Dining, Gallery, Location, Contact],
    Content = Pages[active];
  return (
    <Requests.Provider value={open}>
      <div className={"page p" + [0, 1, 3, 4, 5, 6][active]}>
        <Header />
        <main>{slug === "room" ? <Room r={selected} /> : <Content />}</main>
        <Footer />
        <Social />
        {request && (
          <Modal title={actions[request.type]} close={() => open(null)}>
            <Form {...request} />
          </Modal>
        )}
      </div>
    </Requests.Provider>
  );
}
createRoot(document.getElementById("root")).render(<Router App={App} />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("./sw.js").catch(() => {}),
  );
