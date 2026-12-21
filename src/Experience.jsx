import React, { useRef, useEffect, useState } from "react";
import {
  Download,
  X,
  MapPin,
  ArrowUpRight,
  Instagram,
  Phone,
  Mail,
} from "lucide-react";
import { pg } from "./property";
import { trackEnquiry, trackPageView } from "./supabase";

export function Whats() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M12 1a10.94 10.94 0 0 0-9.45 16.45L1 23l5.7-1.49A10.97 10.97 0 1 0 12 1Zm0 1.91a9.06 9.06 0 1 1-4.68 16.83l-.35-.2-3.25.86.87-3.17-.22-.36A9.06 9.06 0 0 1 12 2.91Z"
      />
      <path
        d="M8.1 6.55c-.31 0-.68.1-.98.44-.35.38-1.2 1.2-1.2 2.87 0 1.68 1.22 3.28 1.4 3.5.16.24 2.4 3.67 5.8 5.05 2.85 1.14 3.43.85 4.05.79.62-.06 2-.82 2.29-1.62.28-.8.28-1.49.19-1.63-.08-.14-.31-.23-.65-.4l-2.34-1.11c-.31-.12-.54-.17-.77.17-.23.34-.88 1.11-1.08 1.34-.2.23-.4.26-.74.09-.34-.18-1.44-.53-2.74-1.69-1.01-.9-1.7-2.01-1.9-2.36-.2-.34-.02-.52.15-.69.16-.15.34-.4.51-.59.17-.2.23-.34.34-.57.12-.23.06-.43-.03-.6-.08-.17-.77-1.85-1.05-2.54-.28-.66-.56-.56-.77-.57Z"
        transform="translate(.65 .3) scale(.91)"
      />
    </svg>
  );
}
export function Social() {
  const ref = useRef(null);
  useEffect(() => {
    const dock = ref.current;
    let timer;
    function place() {
      dock.classList.remove("moving");
      if (innerWidth > 950) return;
      const x = innerWidth - 28;
      const base = innerHeight - parseFloat(getComputedStyle(dock).bottom);
      const obstacles = Array.from(
        document.querySelectorAll(
          "main button,main a,main input,main select,main summary, .photos span, footer a",
        ),
      )
        .map((n) => n.getBoundingClientRect())
        .filter(
          (r) => r.right > x - 22 && r.bottom > base - 250 && r.top < base,
        );
      let lift = 0;
      while (
        lift < 150 &&
        obstacles.some(
          (r) =>
            r.top < base - lift + 3 &&
            r.bottom > base - lift - dock.offsetHeight - 3,
        )
      )
        lift += 10;
      dock.style.setProperty("--lift", lift < 150 ? -lift + "px" : "0px");
    }
    function moving() {
      dock.classList.add("moving");
      clearTimeout(timer);
      timer = setTimeout(place, 145);
    }
    const resize = new ResizeObserver(place);
    resize.observe(document.querySelector("main"));
    window.addEventListener("scroll", moving, { passive: true });
    window.addEventListener("resize", moving);
    return () => {
      resize.disconnect();
      clearTimeout(timer);
      window.removeEventListener("scroll", moving);
      window.removeEventListener("resize", moving);
    };
  }, []);
  return (
    <aside ref={ref} aria-label="Social links" className="socials">
      <a
        aria-label="Instagram"
        href={pg.instagram}
        target="_blank"
        rel="noreferrer"
      >
        <Instagram size={20} />
      </a>
      <a
        aria-label="WhatsApp Avyan"
        href={
          "https://wa.me/" +
          pg.phone +
          "?text=" +
          encodeURIComponent("Hi Avyan, are beds available in Alpha II?")
        }
        onClick={() =>
          trackEnquiry({
            channel: "whatsapp",
            enquiryType: "Floating WhatsApp Dock",
          })
        }
      >
        <Whats />
      </a>
    </aside>
  );
}
export function AutoVideo({ src, poster }) {
  const ref = useRef();
  useEffect(() => {
    const v = ref.current;
    let seen = false;
    function sync() {
      if (seen && !document.hidden && !document.querySelector("dialog[open]")) {
        v.muted = true;
        v.play().catch(() => {});
      } else v.pause();
    }
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.intersectionRatio >= 0.2;
        sync();
      },
      { threshold: [0, 0.2] },
    );
    io.observe(v);
    const mo = new MutationObserver(sync);
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [src]);
  return (
    <video
      ref={ref}
      poster={poster}
      src={src}
      muted
      playsInline
      loop
      preload="none"
      disablePictureInPicture
    />
  );
}
export function MapPanel() {
  const [live, set] = useState(false);
  return (
    <div className="mapScene">
      {live ? (
        <iframe
          title="Google satellite map of the supplied pin"
          src={
            "https://maps.google.com/maps?q=" +
            pg.coordinates +
            "&z=18&t=k&output=embed"
          }
          loading="lazy"
        />
      ) : (
        <>
          <div className="town" aria-hidden="true">
            {Array.from({ length: 81 }, (_, i) => {
              const x = i % 9,
                y = Math.floor(i / 9),
                center = i === 40;
              return (
                <div
                  key={i}
                  className={
                    center
                      ? "plot focal"
                      : x === 5 || y === 3
                        ? "plot road"
                        : i % 7 === 0
                          ? "plot park"
                          : "plot"
                  }
                  style={{
                    "--height":
                      (center ? 54 : 9 + ((i * 37 + x * y * 7) % 25)) + "px",
                  }}
                >
                  <i />
                  <i />
                  <i />
                </div>
              );
            })}
          </div>
          <a className="pin3" href={pg.map} target="_blank" rel="noreferrer">
            <MapPin size={17} />
            The Elite <ArrowUpRight size={15} />
          </a>
        </>
      )}
      <div className="mapbar">
        <span>{live ? "Satellite" : "3D illustration · Alpha II"}</span>
        <button onClick={() => set(!live)}>
          {live ? "3D view" : "Satellite view"}
        </button>
      </div>
    </div>
  );
}
export function Install() {
  const [visible, set] = useState(false);
  useEffect(() => {
    let timer, hide;
    function stop() {
      clearTimeout(timer);
      clearTimeout(hide);
      set(false);
    }
    function ready() {
      if (
        sessionStorage.getItem("install-dismissed") ||
        matchMedia("(display-mode: standalone)").matches
      )
        return;
      timer = setTimeout(() => {
        set(true);
        hide = setTimeout(() => set(false), 9000);
      }, 3500);
    }
    if (window.installEvent) ready();
    window.addEventListener("av-install", ready);
    window.addEventListener("appinstalled", stop);
    return () => {
      stop();
      window.removeEventListener("av-install", ready);
      window.removeEventListener("appinstalled", stop);
    };
  }, []);
  function close() {
    sessionStorage.setItem("install-dismissed", "1");
    set(false);
  }
  return visible ? (
    <aside className="installer">
      <Download size={19} />
      <b>Install Avyan PG</b>
      <button
        className="btn"
        onClick={async () => {
          const e = window.installEvent;
          window.installEvent = null;
          close();
          if (e) await e.prompt();
        }}
      >
        Install
      </button>
      <button aria-label="Dismiss" onClick={close}>
        <X size={17} />
      </button>
    </aside>
  ) : null;
}
export function Router({ App }) {
  const [path, set] = useState(location.href);
  useEffect(() => {
    history.scrollRestoration = "manual";
    const update = () => set(location.href);
    function follow(e) {
      const a = e.target.closest("a[href]");
      if (
        !a ||
        a.target ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        e.metaKey ||
        a.hasAttribute("download")
      )
        return;
      const u = new URL(a.href);
      if (
        u.origin !== location.origin ||
        !/^\/(|rooms|dining|gallery|location|contact|room|devadmin)(\.html)?$/.test(
          u.pathname,
        )
      )
        return;
      e.preventDefault();
      if (u.href === location.href) {
        if (u.hash) document.getElementById(u.hash.slice(1))?.scrollIntoView();
        else scrollTo(0, 0);
        return;
      }
      history.replaceState(
        {
          ...history.state,
          y: scrollY,
          rail: document.querySelector(".rail")?.scrollLeft,
        },
        "",
      );
      history.pushState(null, "", u);
      update();
    }
    document.addEventListener("click", follow);
    window.addEventListener("popstate", update);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("popstate", update);
    };
  }, []);
  React.useLayoutEffect(() => {
    trackPageView(location.pathname + location.search);
    window.scrollTo({ top: history.state?.y ?? 0, behavior: "instant" });
    document
      .querySelector(".rail")
      ?.scrollTo({ left: history.state?.rail ?? 0, behavior: "instant" });
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("appeared");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0, rootMargin: "0px 0px 110px" },
    );
    document.querySelectorAll(".block").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("enter");
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, [path]);
  return (
    <>
      <App key={path} />
      <Install />
    </>
  );
}
