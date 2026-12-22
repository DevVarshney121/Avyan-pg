import React, { useState } from "react";
import { Plus, Save, Trash2, Upload } from "lucide-react";
import { supabase, uploadMediaFile } from "./helpers";

function ImageInput({ label, value, onChange, folder = "cms" }) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, folder);
      onChange(url);
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="media/twin.jpg or https://..."
          style={{ flex: 1, minWidth: 160 }}
        />
        <label className="btn btn-outline btn-sm" style={{ cursor: "pointer", whiteSpace: "nowrap" }}>
          <Upload size={14} /> {uploading ? "Uploading..." : "Upload"}
          <input type="file" accept="image/*,video/*" hidden onChange={handleFile} />
        </label>
      </div>
    </div>
  );
}

export function SiteSettingsEditor({ settings, onRefresh, notify }) {
  const [form, setForm] = useState(settings || {});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from("site_settings")
      .upsert({ ...form, id: 1, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) return notify(error.message);
    notify("Site settings saved");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Site &amp; Hero Settings</h1>
          <p>Edit brand name, contact details, Google Maps link, and homepage Hero banner.</p>
        </div>
      </div>
      <form className="panel" onSubmit={save}>
        <div className="form-grid">
          <div className="field">
            <label>PG / Hostel Name</label>
            <input value={form.pg_name || ""} onChange={(e) => set("pg_name", e.target.value)} required />
          </div>
          <div className="field">
            <label>Area / Location Tag</label>
            <input value={form.area || ""} onChange={(e) => set("area", e.target.value)} />
          </div>
          <div className="field full">
            <label>Full Address</label>
            <input value={form.address || ""} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div className="field">
            <label>WhatsApp &amp; Call Phone (with country code, digits only)</label>
            <input value={form.phone || ""} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div className="field">
            <label>Public Email</label>
            <input value={form.email || ""} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div className="field">
            <label>Visiting Hours</label>
            <input value={form.hours || ""} onChange={(e) => set("hours", e.target.value)} />
          </div>
          <div className="field">
            <label>Annual Hostel Rent (₹)</label>
            <input
              type="number"
              value={form.annual_rent || 180000}
              onChange={(e) => set("annual_rent", Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>Instagram URL</label>
            <input value={form.instagram || ""} onChange={(e) => set("instagram", e.target.value)} />
          </div>
          <div className="field">
            <label>Google Maps URL</label>
            <input value={form.map_url || ""} onChange={(e) => set("map_url", e.target.value)} />
          </div>
          <div className="field">
            <label>Hero Eyebrow</label>
            <input value={form.hero_eyebrow || ""} onChange={(e) => set("hero_eyebrow", e.target.value)} />
          </div>
          <div className="field">
            <label>Hero CTA Button Text</label>
            <input value={form.hero_cta_text || ""} onChange={(e) => set("hero_cta_text", e.target.value)} />
          </div>
          <div className="field">
            <label>Hero Title Line 1</label>
            <input value={form.hero_title_line1 || ""} onChange={(e) => set("hero_title_line1", e.target.value)} />
          </div>
          <div className="field">
            <label>Hero Title Line 2</label>
            <input value={form.hero_title_line2 || ""} onChange={(e) => set("hero_title_line2", e.target.value)} />
          </div>
          <div className="field full">
            <label>Hero Subtitle</label>
            <textarea rows={2} value={form.hero_subtitle || ""} onChange={(e) => set("hero_subtitle", e.target.value)} />
          </div>
          <ImageInput
            label="Hero Floating Photo"
            value={form.hero_image}
            onChange={(v) => set("hero_image", v)}
            folder="hero"
          />
          <div className="field">
            <label>Footer Disclaimer</label>
            <input value={form.footer_disclaimer || ""} onChange={(e) => set("footer_disclaimer", e.target.value)} />
          </div>
        </div>
        <button className="btn" disabled={saving}>
          <Save size={15} /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </>
  );
}

export function PageSectionsEditor({ sections, onRefresh, notify }) {
  const pages = ["home", "rooms", "dining", "gallery", "location", "contact", "room"];
  const [page, setPage] = useState("home");
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newSec, setNewSec] = useState({
    page_slug: "home",
    section_key: "",
    eyebrow: "",
    title: "",
    subtitle: "",
    image_url: "",
    cta_text: "",
    cta_link: "",
    sort_order: 10,
    is_visible: true,
  });

  const pageSections = sections.filter((s) => s.page_slug === page);

  async function saveSection(sec) {
    const { error } = await supabase
      .from("page_sections")
      .update({
        eyebrow: sec.eyebrow,
        title: sec.title,
        subtitle: sec.subtitle,
        image_url: sec.image_url,
        cta_text: sec.cta_text,
        cta_link: sec.cta_link,
        sort_order: Number(sec.sort_order) || 0,
        is_visible: sec.is_visible,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sec.id);
    if (error) return notify(error.message);
    notify("Section updated");
    setEditing(null);
    onRefresh();
  }

  async function createSection(e) {
    e.preventDefault();
    const key =
      newSec.section_key.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_") ||
      "custom_" + Date.now();
    const { error } = await supabase.from("page_sections").insert({
      ...newSec,
      page_slug: page,
      section_key: key,
    });
    if (error) return notify(error.message);
    notify("New section added to " + page);
    setAdding(false);
    setNewSec({
      page_slug: page,
      section_key: "",
      eyebrow: "",
      title: "",
      subtitle: "",
      image_url: "",
      cta_text: "",
      cta_link: "",
      sort_order: 10,
      is_visible: true,
    });
    onRefresh();
  }

  async function deleteSection(id) {
    if (!confirm("Delete this section?")) return;
    const { error } = await supabase.from("page_sections").delete().eq("id", id);
    if (error) return notify(error.message);
    notify("Section deleted");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Pages &amp; Sections</h1>
          <p>Update titles, descriptions, images, or add/remove sections on any page.</p>
        </div>
        <button className="btn" onClick={() => setAdding(!adding)}>
          <Plus size={15} /> Add Section to {page}
        </button>
      </div>

      <div className="pill-tabs" style={{ marginBottom: 18 }}>
        {pages.map((p) => (
          <button
            key={p}
            className={"pill-tab " + (page === p ? "active" : "")}
            onClick={() => {
              setPage(p);
              setEditing(null);
            }}
          >
            {p.toUpperCase()}
          </button>
        ))}
      </div>

      {adding && (
        <form className="panel" onSubmit={createSection}>
          <div className="panel-head">
            <h2>Add Custom Section to "{page}"</h2>
          </div>
          <div className="form-grid">
            <div className="field">
              <label>Eyebrow (small label)</label>
              <input value={newSec.eyebrow} onChange={(e) => setNewSec({ ...newSec, eyebrow: e.target.value })} />
            </div>
            <div className="field">
              <label>Title</label>
              <input value={newSec.title} onChange={(e) => setNewSec({ ...newSec, title: e.target.value })} required />
            </div>
            <div className="field full">
              <label>Description / Subtitle</label>
              <textarea rows={2} value={newSec.subtitle} onChange={(e) => setNewSec({ ...newSec, subtitle: e.target.value })} />
            </div>
            <ImageInput
              label="Section Image (optional)"
              value={newSec.image_url}
              onChange={(v) => setNewSec({ ...newSec, image_url: v })}
              folder="sections"
            />
            <div className="field">
              <label>Button Text (optional)</label>
              <input value={newSec.cta_text} onChange={(e) => setNewSec({ ...newSec, cta_text: e.target.value })} />
            </div>
            <div className="field">
              <label>Button Link (optional, e.g. contact.html#enquire)</label>
              <input value={newSec.cta_link} onChange={(e) => setNewSec({ ...newSec, cta_link: e.target.value })} />
            </div>
          </div>
          <div className="row-actions">
            <button className="btn">Create Section</button>
            <button type="button" className="btn btn-outline" onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {pageSections.map((sec) => (
        <div className="panel" key={sec.id}>
          <div className="panel-head">
            <div>
              <strong>{sec.title || sec.section_key}</strong>{" "}
              <span className="badge">{sec.section_key}</span>{" "}
              {!sec.is_visible && <span className="badge red">Hidden</span>}
            </div>
            <div className="row-actions">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setEditing(editing?.id === sec.id ? null : { ...sec })}
              >
                {editing?.id === sec.id ? "Close" : "Edit"}
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => deleteSection(sec.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {editing?.id === sec.id ? (
            <div className="form-grid">
              <div className="field">
                <label>Eyebrow</label>
                <input value={editing.eyebrow || ""} onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })} />
              </div>
              <div className="field">
                <label>Title</label>
                <input value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div className="field full">
                <label>Subtitle / Description</label>
                <textarea rows={2} value={editing.subtitle || ""} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </div>
              <ImageInput
                label="Section Image"
                value={editing.image_url}
                onChange={(v) => setEditing({ ...editing, image_url: v })}
                folder="sections"
              />
              <div className="field">
                <label>CTA Button Text</label>
                <input value={editing.cta_text || ""} onChange={(e) => setEditing({ ...editing, cta_text: e.target.value })} />
              </div>
              <div className="field">
                <label>CTA Link</label>
                <input value={editing.cta_link || ""} onChange={(e) => setEditing({ ...editing, cta_link: e.target.value })} />
              </div>
              <div className="field">
                <label>Visibility</label>
                <select
                  value={editing.is_visible ? "1" : "0"}
                  onChange={(e) => setEditing({ ...editing, is_visible: e.target.value === "1" })}
                >
                  <option value="1">Visible on website</option>
                  <option value="0">Hidden</option>
                </select>
              </div>
              <div className="field full">
                <button className="btn" onClick={() => saveSection(editing)}>
                  <Save size={15} /> Save Section
                </button>
              </div>
            </div>
          ) : (
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>{sec.subtitle || "No subtitle"}</p>
          )}
        </div>
      ))}
    </>
  );
}

export function RoomsEditor({ rooms, onRefresh, notify }) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    id: "",
    title: "",
    people: 1,
    rent: 15000,
    high: 16000,
    badge: "Available",
    description: "",
    photosText: "media/twin.jpg",
    video_url: "",
    sort_order: 4,
  });

  async function saveRoom(r) {
    const photos = (r.photosText ?? (r.photos || []).join(","))
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const { error } = await supabase.from("rooms").upsert({
      id: r.id.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "-"),
      title: r.title,
      people: Number(r.people),
      rent: Number(r.rent),
      high: Number(r.high),
      badge: r.badge || "Available",
      description: r.description,
      photos,
      video_url: r.video_url || "",
      sort_order: Number(r.sort_order) || 0,
      is_active: true,
      updated_at: new Date().toISOString(),
    });
    if (error) return notify(error.message);
    notify("Room saved");
    setEditing(null);
    setAdding(false);
    onRefresh();
  }

  async function deleteRoom(id) {
    if (!confirm("Delete room " + id + "?")) return;
    const { error } = await supabase.from("rooms").delete().eq("id", id);
    if (error) return notify(error.message);
    notify("Room deleted");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Rooms &amp; Pricing</h1>
          <p>Add, edit, or remove room cards, monthly rent, and room photos.</p>
        </div>
        <button className="btn" onClick={() => setAdding(!adding)}>
          <Plus size={15} /> Add Room
        </button>
      </div>

      {adding && (
        <div className="panel">
          <div className="panel-head"><h2>New Room Type</h2></div>
          <div className="form-grid">
            <div className="field">
              <label>Room ID (slug, e.g. deluxe)</label>
              <input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="deluxe" />
            </div>
            <div className="field">
              <label>Room Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Deluxe Single" />
            </div>
            <div className="field">
              <label>Beds / Occupancy</label>
              <input type="number" value={form.people} onChange={(e) => setForm({ ...form, people: e.target.value })} />
            </div>
            <div className="field">
              <label>Badge (e.g. Available, Popular)</label>
              <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
            </div>
            <div className="field">
              <label>Starting Rent (₹/mo)</label>
              <input type="number" value={form.rent} onChange={(e) => setForm({ ...form, rent: e.target.value })} />
            </div>
            <div className="field">
              <label>Max Rent (₹/mo)</label>
              <input type="number" value={form.high} onChange={(e) => setForm({ ...form, high: e.target.value })} />
            </div>
            <div className="field full">
              <label>Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="field full">
              <label>Photo URLs (comma separated)</label>
              <input value={form.photosText} onChange={(e) => setForm({ ...form, photosText: e.target.value })} />
            </div>
          </div>
          <div className="row-actions">
            <button className="btn" onClick={() => saveRoom(form)}>Create Room</button>
            <button className="btn btn-outline" onClick={() => setAdding(false)}>Cancel</button>
          </div>
        </div>
      )}

      {rooms.map((r) => (
        <div className="panel" key={r.id}>
          <div className="panel-head">
            <div>
              <strong>{r.title}</strong> · ₹{r.rent.toLocaleString("en-IN")}–₹{r.high.toLocaleString("en-IN")}/mo{" "}
              <span className="badge green">{r.badge}</span>
            </div>
            <div className="row-actions">
              <button
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setEditing(
                    editing?.id === r.id
                      ? null
                      : { ...r, photosText: (r.photos || []).join(", ") },
                  )
                }
              >
                {editing?.id === r.id ? "Close" : "Edit"}
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => deleteRoom(r.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {editing?.id === r.id && (
            <div className="form-grid">
              <div className="field">
                <label>Title</label>
                <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div className="field">
                <label>Badge</label>
                <input value={editing.badge || ""} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} />
              </div>
              <div className="field">
                <label>Starting Rent (₹)</label>
                <input type="number" value={editing.rent} onChange={(e) => setEditing({ ...editing, rent: e.target.value })} />
              </div>
              <div className="field">
                <label>Max Rent (₹)</label>
                <input type="number" value={editing.high} onChange={(e) => setEditing({ ...editing, high: e.target.value })} />
              </div>
              <div className="field">
                <label>Occupancy (beds)</label>
                <input type="number" value={editing.people} onChange={(e) => setEditing({ ...editing, people: e.target.value })} />
              </div>
              <ImageInput
                label="Room Video URL (optional)"
                value={editing.video_url}
                onChange={(v) => setEditing({ ...editing, video_url: v })}
                folder="rooms"
              />
              <div className="field full">
                <label>Description</label>
                <textarea rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div className="field full">
                <label>Photos (comma-separated URLs or media/... paths)</label>
                <input value={editing.photosText} onChange={(e) => setEditing({ ...editing, photosText: e.target.value })} />
              </div>
              <div className="field full">
                <button className="btn" onClick={() => saveRoom(editing)}>
                  <Save size={15} /> Save Room
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
}

export function GalleryEditor({ items, onRefresh, notify }) {
  const [form, setForm] = useState({
    category: "Rooms",
    title: "",
    image_url: "",
    video_url: "",
  });

  async function addItem(e) {
    e.preventDefault();
    const { error } = await supabase.from("gallery_items").insert({
      ...form,
      sort_order: items.length + 1,
      is_active: true,
    });
    if (error) return notify(error.message);
    notify("Gallery item added");
    setForm({ category: "Rooms", title: "", image_url: "", video_url: "" });
    onRefresh();
  }

  async function deleteItem(id) {
    if (!confirm("Remove this item from gallery?")) return;
    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) return notify(error.message);
    notify("Gallery item removed");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Gallery (Photos &amp; Videos)</h1>
          <p>Upload new photos or videos and organize them by category.</p>
        </div>
      </div>

      <form className="panel" onSubmit={addItem}>
        <div className="panel-head"><h2>Add Photo or Video</h2></div>
        <div className="form-grid">
          <div className="field">
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Rooms</option>
              <option>Facilities</option>
              <option>Dining</option>
              <option>Videos</option>
            </select>
          </div>
          <div className="field">
            <label>Caption / Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Balcony view" />
          </div>
          <ImageInput
            label="Photo / Poster Image"
            value={form.image_url}
            onChange={(v) => setForm({ ...form, image_url: v })}
            folder="gallery"
          />
          <ImageInput
            label="Video File (optional, for Videos category)"
            value={form.video_url}
            onChange={(v) => setForm({ ...form, video_url: v })}
            folder="videos"
          />
        </div>
        <button className="btn"><Plus size={15} /> Add to Gallery</button>
      </form>

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Preview</th>
                <th>Title</th>
                <th>Category</th>
                <th>Media Path</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>
                    {it.image_url && (
                      <img
                        className="thumb"
                        src={it.image_url.startsWith("http") ? it.image_url : "../" + it.image_url}
                        alt={it.title}
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                    )}
                  </td>
                  <td><strong>{it.title}</strong></td>
                  <td><span className="badge">{it.category}</span></td>
                  <td style={{ fontSize: 12, color: "var(--muted)" }}>{it.video_url || it.image_url}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteItem(it.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function DiningEditor({ menu, onRefresh, notify }) {
  const [rows, setRows] = useState(menu || []);

  async function saveDay(row) {
    const { error } = await supabase
      .from("dining_menu")
      .update({
        breakfast: row.breakfast,
        lunch: row.lunch,
        dinner: row.dinner,
      })
      .eq("id", row.id);
    if (error) return notify(error.message);
    notify(row.day_name + " menu updated");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Weekly Dining Menu</h1>
          <p>Update Breakfast, Lunch, and Dinner for Monday through Sunday.</p>
        </div>
      </div>
      {rows.map((r, idx) => (
        <div className="panel" key={r.id}>
          <div className="panel-head">
            <h2>{r.day_name}</h2>
            <button className="btn btn-sm" onClick={() => saveDay(r)}>
              <Save size={14} /> Save {r.day_name}
            </button>
          </div>
          <div className="form-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
            <div className="field">
              <label>Breakfast</label>
              <input
                value={r.breakfast}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...r, breakfast: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="field">
              <label>Lunch</label>
              <input
                value={r.lunch}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...r, lunch: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="field">
              <label>Dinner</label>
              <input
                value={r.dinner}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...r, dinner: e.target.value };
                  setRows(next);
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export function ListsEditor({ facilities, faqs, places, onRefresh, notify }) {
  const [facName, setFacName] = useState("");
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");
  const [place, setPlace] = useState({ category: "Colleges", area: "Knowledge Park III", name: "" });

  async function addFacility(e) {
    e.preventDefault();
    const { error } = await supabase.from("facilities").insert({ name: facName, sort_order: facilities.length + 1 });
    if (error) return notify(error.message);
    setFacName("");
    notify("Facility added");
    onRefresh();
  }

  async function addFaq(e) {
    e.preventDefault();
    const { error } = await supabase.from("faqs").insert({ question: faqQ, answer: faqA, sort_order: faqs.length + 1 });
    if (error) return notify(error.message);
    setFaqQ("");
    setFaqA("");
    notify("FAQ added");
    onRefresh();
  }

  async function addPlace(e) {
    e.preventDefault();
    const { error } = await supabase.from("nearby_places").insert({ ...place, sort_order: places.length + 1 });
    if (error) return notify(error.message);
    setPlace({ ...place, name: "" });
    notify("Nearby place added");
    onRefresh();
  }

  async function removeRow(table, id) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return notify(error.message);
    notify("Deleted");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Facilities, FAQs &amp; Nearby Places</h1>
          <p>Quickly add or remove checklist items, common questions, and nearby landmarks.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><h2>Facilities ({facilities.length})</h2></div>
          <form onSubmit={addFacility} style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input
              value={facName}
              onChange={(e) => setFacName(e.target.value)}
              placeholder="New facility (e.g. Power backup)"
              required
              style={{ flex: 1, padding: "8px 10px", borderRadius: 6, border: "1px solid var(--border)" }}
            />
            <button className="btn btn-sm"><Plus size={14} /> Add</button>
          </form>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {facilities.map((f) => (
              <span className="badge" key={f.id} style={{ padding: "5px 10px", fontSize: 12 }}>
                {f.name}
                <button
                  onClick={() => removeRow("facilities", f.id)}
                  style={{ border: 0, background: "transparent", cursor: "pointer", padding: 0, marginLeft: 4, color: "var(--danger)" }}
                  aria-label="Remove"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h2>Nearby Places ({places.length})</h2></div>
          <form onSubmit={addPlace} className="form-grid" style={{ marginBottom: 12 }}>
            <div className="field">
              <select value={place.category} onChange={(e) => setPlace({ ...place, category: e.target.value })}>
                <option>Colleges</option>
                <option>Metro</option>
                <option>Markets</option>
                <option>Hospitals</option>
              </select>
            </div>
            <div className="field">
              <input value={place.area} onChange={(e) => setPlace({ ...place, area: e.target.value })} placeholder="Area" required />
            </div>
            <div className="field full" style={{ display: "flex", flexDirection: "row", gap: 8 }}>
              <input value={place.name} onChange={(e) => setPlace({ ...place, name: e.target.value })} placeholder="Place name" required />
              <button className="btn btn-sm"><Plus size={14} /> Add</button>
            </div>
          </form>
          <div style={{ maxHeight: 220, overflowY: "auto" }}>
            {places.map((p) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span><strong>{p.name}</strong> <small style={{ color: "var(--muted)" }}>({p.category})</small></span>
                <button className="btn btn-danger btn-sm" onClick={() => removeRow("nearby_places", p.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><h2>FAQs ({faqs.length})</h2></div>
        <form onSubmit={addFaq} className="form-grid" style={{ marginBottom: 16 }}>
          <div className="field full">
            <label>Question</label>
            <input value={faqQ} onChange={(e) => setFaqQ(e.target.value)} required placeholder="Enter question" />
          </div>
          <div className="field full">
            <label>Answer</label>
            <textarea rows={2} value={faqA} onChange={(e) => setFaqA(e.target.value)} required placeholder="Enter answer" />
          </div>
          <div><button className="btn btn-sm"><Plus size={14} /> Add FAQ</button></div>
        </form>
        {faqs.map((f) => (
          <div key={f.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderTop: "1px solid var(--border)" }}>
            <div>
              <strong style={{ fontSize: 14 }}>{f.question}</strong>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--muted)" }}>{f.answer}</p>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => removeRow("faqs", f.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
