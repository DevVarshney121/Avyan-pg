import React, { createContext, useContext, useEffect, useState } from "react";
import { pg as defaultPg } from "./property";
import { places as defaultPlaces } from "./nearby";
import { fetchCmsData, resolveMediaUrl } from "./supabase";

const CmsContext = createContext(null);

const defaultFaqs = [
  {
    question: "What room types are available?",
    answer:
      "Single rooms, double sharing and triple sharing are available for boys. Contact us to check vacancies.",
  },
  {
    question: "Is food included in the rent?",
    answer:
      "Yes. Breakfast, lunch and dinner are vegetarian, with unlimited servings. Ask about a packed lunch for college.",
  },
  {
    question: "How can I book a room?",
    answer:
      "Select Book a seat, choose your room and send your request. The manager will confirm your rate and availability.",
  },
  {
    question: "Where is Avyan Resident PG & Hostel?",
    answer: defaultPg.address,
  },
  {
    question: "Is electricity included?",
    answer:
      "Monthly PG rent excludes room electricity. The yearly double-sharing hostel plan includes electricity and services.",
  },
];

function buildInitialState() {
  return {
    loaded: false,
    settings: {
      pg_name: defaultPg.name,
      area: defaultPg.area,
      address: defaultPg.address,
      phone: defaultPg.phone,
      email: defaultPg.email,
      instagram: defaultPg.instagram,
      map_url: defaultPg.map,
      coordinates: defaultPg.coordinates,
      hours: defaultPg.hours,
      annual_rent: defaultPg.annual,
      formspree_endpoint: defaultPg.endpoint,
      hero_eyebrow: defaultPg.area,
      hero_title_line1: "LIVE EASY.",
      hero_title_line2: "FEEL AT HOME.",
      hero_subtitle: "",
      hero_cta_text: "Explore rooms",
      hero_image: "media/twin.jpg",
      footer_disclaimer:
        "Demo photos and rates. Confirm availability and facilities before booking.",
    },
    sections: [],
    rooms: defaultPg.rooms.map((r) => ({
      ...r,
      badge: "Demo",
      photos: r.photos.map((p) => resolveMediaUrl(p)),
      video_url: "media/" + r.id + ".mp4",
      specs: [
        ["Storage", "Personal wardrobe"],
        ["Cooling", "AC"],
        ["Washroom", "Attached"],
        ["Meals", "Unlimited veg"],
      ],
    })),
    facilities: defaultPg.facilities.map((name) => ({ name, category: "General" })),
    menu: defaultPg.menu,
    gallery: defaultPg.gallery,
    faqs: defaultFaqs,
    places: defaultPlaces,
  };
}

export function CmsProvider({ children }) {
  const [cms, setCms] = useState(buildInitialState);

  useEffect(() => {
    let active = true;
    fetchCmsData()
      .then((data) => {
        if (!active) return;
        setCms((prev) => {
          const next = { ...prev, loaded: true };
          if (data.settings) next.settings = { ...prev.settings, ...data.settings };
          if (data.sections?.length) next.sections = data.sections;
          if (data.rooms?.length) {
            next.rooms = data.rooms.map((r) => ({
              ...r,
              photos: Array.isArray(r.photos)
                ? r.photos.map(resolveMediaUrl)
                : [],
              video_url: r.video_url || "",
              specs: Array.isArray(r.specs) ? r.specs : [],
            }));
          }
          if (data.facilities?.length) next.facilities = data.facilities;
          if (data.menu?.length) {
            next.menu = data.menu.map((m) => [m.breakfast, m.lunch, m.dinner]);
          }
          if (data.gallery?.length) {
            const grouped = {};
            data.gallery.forEach((item) => {
              const cat = item.category || "Rooms";
              if (!grouped[cat]) grouped[cat] = [];
              grouped[cat].push([
                resolveMediaUrl(item.image_url),
                item.title,
                item.video_url || "",
              ]);
            });
            next.gallery = grouped;
          }
          if (data.faqs?.length) next.faqs = data.faqs;
          if (data.places?.length) next.places = data.places;
          return next;
        });
      })
      .catch(() => {
        // Keep fallback data if Supabase is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const getSection = (pageSlug, sectionKey, fallback = {}) => {
    const found = cms.sections.find(
      (s) => s.page_slug === pageSlug && s.section_key === sectionKey,
    );
    return found ? { ...fallback, ...found } : fallback;
  };

  const getCustomSections = (pageSlug, knownKeys = []) =>
    cms.sections.filter(
      (s) => s.page_slug === pageSlug && !knownKeys.includes(s.section_key),
    );

  return (
    <CmsContext.Provider value={{ cms, getSection, getCustomSections }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  return useContext(CmsContext);
}
