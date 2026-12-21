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
const mapLink =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(pg.address);
function MapPanel() {
  const [live, load] = useState(false);
  if (!live)
    return (
      <div className="map localmap">
        <svg
          viewBox="0 0 520 420"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="blocks"
              width="100"
              height="80"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-23)"
            >
              <rect width="100" height="80" fill="#252f32" />
              <path
                d="M0 0H100V80H0Z M0 40H100 M70 0V40 M32 40V80"
                stroke="#394347"
                strokeWidth="3"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="520" height="420" fill="url(#blocks)" />
          <path
            d="M0 0L85 0L122 80L0 132ZM520 278L420 320L463 420H520"
            fill="#344d40"
          />
          <path
            d="M-20 230L550 -12M-20 390L550 148M0 500L520 280M53 0L270 510M298 -20L490 430M420 -20L610 420"
            stroke="#4b555a"
            strokeWidth="11"
            fill="none"
          />
          <path
            d="M154 317L320 246L285 170"
            stroke="#94ff86"
            strokeDasharray="5 6"
            strokeWidth="3"
            fill="none"
          />
          <circle cx="154" cy="317" r="7" fill="#d3e4ef" />
        </svg>
        <span>Alpha II</span>
        <b className="pin">
          <MapPin size={18} /> Avyan
        </b>
        <b className="station">
          <TrainFront size={18} /> Alpha 1
        </b>
        <b className="market">G Block market</b>
        <small>Illustration · Not to scale</small>
        <button onClick={() => load(true)}>
          Load map <Expand size={14} />
        </button>
      </div>
    );
  return (
    <iframe
      loading="lazy"
      className="map"
      title="Avyan location on Google Maps"
      src={
        "https://maps.google.com/maps?q=" +
        encodeURIComponent(pg.address) +
        "&z=16&output=embed"
      }
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
function Video({ text, src = pg.video }) {
  const [show, set] = useState(false);
  return (
    <>
      <button className={text ? "clip" : "watch"} onClick={() => set(true)}>
        {text || (
          <>
            <span className="circle">
              <Play fill="currentColor" />
            </span>
            Watch video
          </>
        )}
      </button>
      {show && (
        <Modal title="Video tour" close={() => set(false)}>
          <video controls autoPlay muted playsInline src={src} />
        </Modal>
      )}
    </>
  );
}
function Hero() {
  const turn = useRef(null);
  const [motion, move] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [full, setFull] = useState(false);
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
            <Video />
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
            <Tour hero controller={turn} motion={motion && !full} />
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
              title="Open 3D tour"
              aria-label="Open 3D tour"
              onClick={() => setFull(true)}
            >
              <Expand />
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
      {full && (
        <Modal close={() => setFull(false)} title="Twin room in 3D">
          <Suspense fallback="Loading…">
            <Tour />
          </Suspense>
        </Modal>
      )}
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
  const [visible, set] = useState(location.hash === "#tour");
  return (
    <div id="tour">
      {visible ? (
        <Suspense fallback={<p>Loading the room…</p>}>
          <Tour />
        </Suspense>
      ) : (
        <button className="tour launch" onClick={() => set(true)}>
          {<img src="media/room-poster.png" alt="Twin room layout" />}
          <span className="tag">
            <Rotate3D /> Open 3D tour
          </span>
        </button>
      )}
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
  const [message, review] = useState("");
  const [choice, choose] = useState(room?.id || "");
  const [term, select] = useState(plan || "Monthly");
  const r = rooms.find((r) => r.id === choice);
  const [copied, copy] = useState(false);
  const [saved, status] = useState("");
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    review(
      [
        "Hi " + pg.name + ",",
        "I’m " + f.get("name").trim() + " (" + f.get("mobile") + ").",
        type === 0
          ? "Please call me about availability."
          : type === 1
            ? "I’d like to book a seat. Please confirm availability and final pricing."
            : "Please share room details and availability.",
        r ? r.title + " · " + term : "Any room",
        f.get("date") ? "Move-in date: " + f.get("date") : "",
        f.get("note"),
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  if (type === 2)
    return (
      <>
        <p>
          Resident sign-in is coming soon. No account is required to enquire or
          book a seat.
        </p>
        <a href="contact.html" className="btn">
          Contact Avyan
        </a>
      </>
    );
  return (
    <>
      <form hidden={!!message} onSubmit={submit} className="shortform">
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
        <button className="btn">
          Review request <ArrowRight />
        </button>
        <small>
          {pg.phone
            ? "Send via WhatsApp after review."
            : "Demo preview · No requests are sent."}
        </small>
      </form>
      {message && (
        <div className="review">
          <p className="draft">{message}</p>
          {pg.phone ? (
            <a
              className="btn"
              href={wa(message)}
              target="_blank"
              rel="noreferrer"
            >
              Send on WhatsApp <ArrowUpRight />
            </a>
          ) : (
            <>
              <p>
                Preview only. The manager’s number is pending. No request was
                sent.
              </p>
              <button
                className="btn"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    copy(true);
                  } catch {
                    status("Select the message above to copy it.");
                  }
                }}
              >
                {copied ? "Copied" : "Copy message"}
              </button>
              {saved}
            </>
          )}
          <button
            className="edit"
            onClick={() => {
              review("");
              copy(false);
              status("");
            }}
          >
            Edit details
          </button>
        </div>
      )}
    </>
  );
}
function Header() {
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
          <Action type={0} style="req">
            <Phone size={15} />
            <span>Request call</span>
          </Action>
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
        {[House, BedDouble, Utensils, Images, MapPin, Phone].map((Icon, i) => (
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
      behavior: "smooth",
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
            <a href={details(r)}>{pic(r.photos[0], r.title)}</a>
            <Video
              text={
                <>
                  <Play size={13} fill="currentColor" />
                  Tour video
                </>
              }
              src={"media/" + r.id + ".mp4"}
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
function Lightbox({ items, index, close }) {
  const [i, set] = useState(index);
  function move(by) {
    set((v) => (v + by + items.length) % items.length);
  }
  useEffect(() => {
    function keys(e) {
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [items]);
  const [id, name, video] = items[i];
  return (
    <Modal title={name} close={close}>
      {video ? (
        <video
          key={video}
          controls
          autoPlay
          muted
          playsInline
          src={"media/" + video}
        />
      ) : (
        pic(id, name, "large")
      )}
      <div className="spread">
        <button
          className="circle"
          aria-label="Previous"
          onClick={() => move(-1)}
        >
          <ArrowLeft />
        </button>
        {i + 1} / {items.length}
        <button className="circle" aria-label="Next" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
    </Modal>
  );
}
function Grid({ items }) {
  const [at, set] = useState(null);
  return (
    <>
      <div className="photos">
        {items.map(([id, name, video], i) => (
          <button key={name} onClick={() => set(i)}>
            {pic(id, name)}
            <span>
              {video && <Play size={16} />}
              {name}
              <Expand size={15} />
            </span>
          </button>
        ))}
      </div>
      {at !== null && (
        <Lightbox items={items} index={at} close={() => set(null)} />
      )}
    </>
  );
}
function Film({ r }) {
  const [i, set] = useState(0),
    [open, show] = useState(false);
  return (
    <div className="filmview">
      <button
        className="still"
        aria-label="Enlarge room photo"
        onClick={() => show(true)}
      >
        {pic(r.photos[i], r.title, "mainpic")}
        <span>
          <Expand size={16} /> {i + 1} / {r.photos.length}
        </span>
      </button>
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
      {open && (
        <Lightbox
          items={r.photos.map((id) => [id, r.title])}
          index={i}
          close={() => show(false)}
        />
      )}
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
          <video
            poster={"media/" + r.photos[0] + ".jpg"}
            controls
            playsInline
            preload="none"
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
          {label("Explore from G Block")}
          <h2>Near Avyan</h2>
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
        {results.slice(0, compact ? results.length : limit).map((p, i) => {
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
              {!compact && pic(cover[k], "")}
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
          Open directions for the current route and travel time. Category photos
          are illustrative.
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
            <Meals />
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
  const cats = ["All", ...Object.keys(pg.gallery)];
  const [i, set] = useState(Math.max(0, cats.indexOf(query.get("type"))));
  return (
    <>
      <Block>
        {head(
          "Photos & videos",
          "Inside Avyan",
          "Select a photo or tour to open it.",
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
              [
                Phone,
                "Phone",
                pg.phone ? "+" + pg.phone : "Request a call",
                phone,
              ],
              [
                MessageCircle,
                "WhatsApp",
                pg.phone ? "Chat with us" : "Preview enquiry",
                send,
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
  const [request, open] = useState(null);
  useTilt();
  useEffect(() => {
    if (slug === "room") document.title = selected.title + " | " + pg.name;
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
        {request && (
          <Modal title={actions[request.type]} close={() => open(null)}>
            <Form {...request} />
          </Modal>
        )}
      </div>
    </Requests.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
