import React, { useMemo, useState } from "react";
import {
  Globe,
  MessageCircle,
  Phone,
  Mail,
  Users,
  Trash2,
  RefreshCw,
  MapPin,
  Instagram,
  Activity,
} from "lucide-react";
import { supabase } from "../supabase";

const SOURCE_LABELS = {
  google_search: { label: "Google Search", icon: Globe, tone: "green" },
  google: { label: "Google Search", icon: Globe, tone: "green" },
  google_maps: { label: "Google Maps", icon: MapPin, tone: "amber" },
  instagram: { label: "Instagram", icon: Instagram, tone: "" },
  whatsapp: { label: "WhatsApp", icon: MessageCircle, tone: "green" },
  direct: { label: "Direct URL", icon: Activity, tone: "" },
  other: { label: "Other Websites", icon: Globe, tone: "" },
};

export function AnalyticsView({
  traffic,
  enquiries,
  residents = [],
  onRefresh,
  notify,
}) {
  const [channelFilter, setChannelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => {
    const totalVisits = traffic.length;
    const isGoogle = (s) => s === "google" || s === "google_search";
    const googleSearchVisits = traffic.filter((t) => isGoogle(t.source)).length;
    const googleMapsVisits = traffic.filter((t) => t.source === "google_maps").length;
    const instaVisits = traffic.filter((t) => t.source === "instagram").length;
    const uniqueSessions = new Set(traffic.map((t) => t.session_id).filter(Boolean)).size;

    const totalEnq = enquiries.length;
    const waCount = enquiries.filter((e) => e.channel === "whatsapp").length;
    const callCount = enquiries.filter((e) => e.channel === "call").length;
    const emailCount = enquiries.filter(
      (e) => e.channel === "email" || e.channel === "form",
    ).length;

    const dayMap = {};
    traffic.forEach((t) => {
      const d = t.visit_date || (t.created_at || "").slice(0, 10);
      if (!d) return;
      if (!dayMap[d])
        dayMap[d] = { date: d, total: 0, google: 0, sessions: new Set() };
      dayMap[d].total += 1;
      if (isGoogle(t.source) || t.source === "google_maps") dayMap[d].google += 1;
      if (t.session_id) dayMap[d].sessions.add(t.session_id);
    });
    const daily = Object.values(dayMap)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((d) => ({ ...d, unique: d.sessions.size }));

    const monthMap = {};
    traffic.forEach((t) => {
      const m = (t.visit_date || t.created_at || "").slice(0, 7);
      if (!m) return;
      if (!monthMap[m])
        monthMap[m] = { month: m, total: 0, google: 0, sessions: new Set() };
      monthMap[m].total += 1;
      if (isGoogle(t.source) || t.source === "google_maps") monthMap[m].google += 1;
      if (t.session_id) monthMap[m].sessions.add(t.session_id);
    });
    const monthly = Object.values(monthMap)
      .sort((a, b) => b.month.localeCompare(a.month))
      .map((m) => ({ ...m, unique: m.sessions.size }));

    const sourceMap = {};
    traffic.forEach((t) => {
      const s = t.source === "google" ? "google_search" : t.source || "direct";
      sourceMap[s] = (sourceMap[s] || 0) + 1;
    });
    const sources = Object.entries(sourceMap).sort((a, b) => b[1] - a[1]);

    return {
      totalVisits,
      googleSearchVisits,
      googleMapsVisits,
      instaVisits,
      uniqueSessions,
      totalEnq,
      waCount,
      callCount,
      emailCount,
      daily,
      monthly,
      sources,
    };
  }, [traffic, enquiries]);

  const maxDaily = Math.max(1, ...stats.daily.map((d) => d.total));

  const filteredEnquiries = enquiries.filter(
    (e) =>
      (channelFilter === "all" || e.channel === channelFilter) &&
      (statusFilter === "all" || e.status === statusFilter),
  );

  async function updateStatus(id, status) {
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
    if (error) return notify(error.message);
    notify("Status updated");
    onRefresh();
  }

  async function updateNotes(id, admin_notes) {
    const { error } = await supabase.from("enquiries").update({ admin_notes }).eq("id", id);
    if (error) return notify(error.message);
    notify("Note saved");
  }

  async function deleteEnquiry(id) {
    if (!confirm("Delete this enquiry?")) return;
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) return notify(error.message);
    notify("Enquiry deleted");
    onRefresh();
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1>Traffic &amp; Enquiries</h1>
            <span className="badge green">● Live</span>
          </div>
          <p>Real-time visitors, traffic sources (Google Search, Maps, Instagram), and every form/WhatsApp/Call lead.</p>
        </div>
        <button className="btn btn-outline" onClick={onRefresh}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <small>
            Total Visitors <Users size={15} />
          </small>
          <strong>{stats.totalVisits}</strong>
          <span>{stats.uniqueSessions} unique visitors</span>
        </div>
        <div className="kpi-card">
          <small>
            Google Search &amp; Maps <Globe size={15} />
          </small>
          <strong>{stats.googleSearchVisits + stats.googleMapsVisits}</strong>
          <span>
            {stats.googleSearchVisits} Search · {stats.googleMapsVisits} Maps
          </span>
        </div>
        <div className="kpi-card">
          <small>
            Instagram &amp; Social <Instagram size={15} />
          </small>
          <strong>{stats.instaVisits}</strong>
          <span>Instagram referrals</span>
        </div>
        <div className="kpi-card">
          <small>
            Total Leads <MessageCircle size={15} />
          </small>
          <strong>{stats.totalEnq}</strong>
          <span>
            {stats.waCount} WA · {stats.callCount} Call · {stats.emailCount} Form
          </span>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h2>Where Visitors Come From</h2>
            <span className="badge">Real-time Sources</span>
          </div>
          {stats.sources.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 14 }}>
              No visitor traffic recorded yet. As visitors open your website from Google, Instagram, Maps, or WhatsApp, they will appear here automatically.
            </p>
          ) : (
            <div className="source-list">
              {stats.sources.map(([src, cnt]) => {
                const meta = SOURCE_LABELS[src] || {
                  label: src,
                  icon: Globe,
                  tone: "",
                };
                const Icon = meta.icon;
                const pct = stats.totalVisits
                  ? Math.round((cnt / stats.totalVisits) * 100)
                  : 0;
                return (
                  <div className="source-row" key={src}>
                    <div className="source-meta">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Icon size={14} /> <strong>{meta.label}</strong>
                      </span>
                      <span>
                        <b>{cnt}</b> ({pct}%)
                      </span>
                    </div>
                    <div className="source-track">
                      <div className="source-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Day-wise Traffic (Last 14 Days)</h2>
            <span className="badge green">Green = Google</span>
          </div>
          {stats.daily.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 14 }}>
              No daily traffic yet.
            </p>
          ) : (
            <div className="bar-chart">
              {stats.daily.map((d) => {
                const totalH = Math.max(6, Math.round((d.total / maxDaily) * 115));
                const googleH = d.total ? Math.round((d.google / d.total) * totalH) : 0;
                return (
                  <div
                    className="bar-col"
                    key={d.date}
                    title={`${d.date}: ${d.total} visits (${d.google} from Google)`}
                  >
                    <small>{d.total}</small>
                    <div className="bar-stack" style={{ height: totalH }}>
                      <div className="bar-google" style={{ height: googleH }} />
                    </div>
                    <small>{d.date.slice(5)}</small>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Month-wise Traffic</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Total Visits</th>
                <th>Unique Visitors</th>
                <th>Google (Search + Maps)</th>
              </tr>
            </thead>
            <tbody>
              {stats.monthly.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: "var(--muted)" }}>
                    No monthly data yet.
                  </td>
                </tr>
              ) : (
                stats.monthly.map((m) => (
                  <tr key={m.month}>
                    <td><strong>{m.month}</strong></td>
                    <td>{m.total}</td>
                    <td>{m.unique}</td>
                    <td>
                      <span className="badge green">{m.google}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Signed-in Website Users ({residents.length})</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Method</th>
                <th>Last Login</th>
              </tr>
            </thead>
            <tbody>
              {residents.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: "var(--muted)" }}>
                    No signed-in users yet.
                  </td>
                </tr>
              ) : (
                residents.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.email}</strong></td>
                    <td>{u.full_name || "-"}</td>
                    <td><span className="badge green">{u.provider}</span></td>
                    <td>
                      {new Date(u.last_login_at).toLocaleString("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>All User Enquiries &amp; Leads ({filteredEnquiries.length})</h2>
          <div className="row-actions">
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border)" }}
            >
              <option value="all">All Channels</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="call">Call</option>
              <option value="email">Email / Form</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border)" }}
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="visited">Visited</option>
              <option value="booked">Booked</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Channel</th>
                <th>User Details</th>
                <th>Room &amp; Plan</th>
                <th>Status</th>
                <th>Admin Note</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ color: "var(--muted)" }}>
                    No enquiries found for this filter.
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((e) => (
                  <tr key={e.id}>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {new Date(e.created_at).toLocaleString("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td>
                      <span
                        className={
                          "badge " +
                          (e.channel === "whatsapp"
                            ? "green"
                            : e.channel === "call"
                              ? "amber"
                              : "")
                        }
                      >
                        {e.channel === "whatsapp" && <MessageCircle size={12} />}
                        {e.channel === "call" && <Phone size={12} />}
                        {e.channel === "email" && <Mail size={12} />}
                        {e.channel}
                      </span>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                        {e.enquiry_type}
                      </div>
                    </td>
                    <td>
                      <strong>{e.name || "Direct Click"}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        {e.mobile ? `📞 ${e.mobile}` : e.page_path}
                      </div>
                      {e.note && <div style={{ fontSize: 12, marginTop: 2 }}>{e.note}</div>}
                    </td>
                    <td>
                      {e.room_title || "-"}
                      {e.plan && (
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          {e.plan} {e.move_in_date ? `· ${e.move_in_date}` : ""}
                        </div>
                      )}
                    </td>
                    <td>
                      <select
                        value={e.status}
                        onChange={(ev) => updateStatus(e.id, ev.target.value)}
                        style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid var(--border)" }}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="visited">Visited</option>
                        <option value="booked">Booked</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>
                      <input
                        defaultValue={e.admin_notes || ""}
                        placeholder="Add note..."
                        onBlur={(ev) => {
                          if (ev.target.value !== (e.admin_notes || "")) {
                            updateNotes(e.id, ev.target.value);
                          }
                        }}
                        style={{
                          padding: "4px 8px",
                          borderRadius: 6,
                          border: "1px solid var(--border)",
                          width: 150,
                        }}
                      />
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        aria-label="Delete enquiry"
                        onClick={() => deleteEnquiry(e.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
