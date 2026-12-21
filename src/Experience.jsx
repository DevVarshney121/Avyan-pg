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
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        d="M4.1 17.2a9.3 9.3 0 1 1 3.2 3L2.8 21.4Z"
      />
      <path d="M8 6.8q1.1-.3 1.4.4l1 2.2c.3.7-.9 1.3-1 1.8q1.1 2.2 3.9 3.4c.5-.1 1-1.7 1.7-1.5l2.4 1.2q.4.2.1 1.3-.6 1.9-3 1.7C10 16.8 5 11.1 6.9 7.9Z" />
    </svg>
  );
}
export function Social() {
  return (
    <aside className="socials">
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
      if (u.origin !== location.origin || !/(\/|\.html)$/.test(u.pathname))
        return;
      e.preventDefault();
      if (u.href === location.href) {
        if (u.hash) document.getElementById(u.hash.slice(1))?.scrollIntoView();
        else scrollTo(0, 0);
        return;
      }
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
    window.scrollTo({ top: 0, behavior: "instant" });
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("appeared");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0, rootMargin: "0px 0px 40px" },
    );
    document
      .querySelectorAll(".block,.stay,.foodrow article,.locate,.photos,.nearby")
      .forEach((el) => {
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
