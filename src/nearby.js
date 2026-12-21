import { pg } from "./property";
const entries = [
  [
    "Colleges",
    "Knowledge Park III",
    "GL Bajaj Institute of Technology and Management|Sharda University|IIMT College of Engineering|ITS Engineering College|KCC Institute|Accurate Group of Institutions|JIMS Greater Noida|GL Bajaj Institute of Management and Research|GL Bajaj College of Technology and Management|Amity University Greater Noida",
  ],
  [
    "Colleges",
    "Knowledge Park II",
    "Galgotias College of Engineering and Technology|NIET|GNIOT|BIMTECH|Mangalmay Group of Institutions|Lloyd Law College|Lloyd Institute of Engineering and Technology|Lloyd Institute of Management and Technology|IILM University|Galgotias College of Pharmacy|Galgotias Institute of Management and Technology",
  ],
  [
    "Colleges",
    "Knowledge Park I",
    "Ram-Eesh Institute of Vocational and Technical Education|Janhit College of Law",
  ],
  [
    "Metro",
    "Aqua Line",
    "Alpha 1 Metro Station|Delta 1 Metro Station|Pari Chowk Metro Station|Knowledge Park II Metro Station",
  ],
  [
    "Markets",
    "Greater Noida",
    "Jagat Farm Market|Alpha 1 Commercial Belt|Ansal Plaza|Omaxe Connaught Place|The Grand Venice Mall|Omaxe India Trade Centre",
  ],
  [
    "Hospitals",
    "Greater Noida",
    "Kailash Hospital|Yatharth Super Speciality Hospital|Navin Hospital|Sharda Hospital",
  ],
];
export const places = entries.flatMap(([category, area, group]) =>
  group.split("|").map((name) => ({ category, area, name })),
);
export const categories = ["Colleges", "Metro", "Markets", "Hospitals"];
export function directions(place) {
  const params = new URLSearchParams({
    api: "1",
    origin: pg.coordinates,
    destination: [
      place.name,
      place.area,
      place.area === "Greater Noida" ? "" : "Greater Noida",
      "Uttar Pradesh",
    ]
      .filter(Boolean)
      .join(", "),
  });
  if (place.placeId) params.set("destination_place_id", place.placeId);
  return "https://www.google.com/maps/dir/?" + params;
}
export async function getPlaces(signal) {
  const endpoint = import.meta.env.VITE_NEARBY_URL;
  if (!endpoint) return places;
  const response = await fetch(endpoint, { signal });
  if (!response.ok) throw Error("Directory unavailable");
  const data = await response.json();
  const entries = data.places?.filter(
    (p) =>
      p &&
      categories.includes(p.category) &&
      typeof p.name === "string" &&
      p.name.trim() &&
      typeof p.area === "string",
  );
  if (!entries?.length) throw Error("No results");
  return entries.map((p) => ({
    ...p,
    placeId: typeof p.placeId === "string" ? p.placeId : "",
    km: Number.isFinite(p.km) && p.km >= 0 ? p.km : null,
    minutes: Number.isFinite(p.minutes) && p.minutes >= 0 ? p.minutes : null,
  }));
}
