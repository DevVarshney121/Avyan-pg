import React, { useMemo, useState } from "react";
import {
  Globe,
  MessageCircle,
  Phone,
  Mail,
  Users,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../supabase";

export function AnalyticsView({ traffic, enquiries, onRefresh, notify }) {
  const [channelFilter, setChannelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => {
    const totalVisits = traffic.length;
    const googleVisits = traffic.filter((t) => t.source === "google").length;
    const uniqueSessions = new Set(traffic.map((t) => t.session_id).filter(Boolean)).size;

    const totalEnq = enquiries.length;
    const waCount = enquiries.filter((e) => e.channel === "whatsapp").length;
    const callCount = enquiries.filter((e) => e.channel === "call").length;
    const emailCount = enquiries.filter((e) => e.channel === "email" || e.channel === "form").length;

    // Day-wise aggregation (last 14 days)
    const dayMap = {};
    traffic.forEach((t) => {
      const d = t.visit_date || (t.created_at || "").slice(0, 10);
      if (!d) return;
      if (!dayMap[d]) dayMap[d] = { date: d, total: 0, google: 0, sessions: new Set() };
      dayMap[d].total += 1;
      if (t.source === "google") dayMap[d].google += 1;
      if (t.session_id) dayMap[d].sessions.add(t.session_id);
    });
    const daily = Object.values(dayMap)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((d) => ({ ...d, unique: d.sessions.size }));

    // Month-wise aggregation
    const monthMap = {};
    traffic.forEach((t) => {
      const m = (t.visit_date || t.created_at || "").slice(0, 7);
      if (!m) return;
      if (!monthMap[m]) monthMap[m] = { month: m, total: 0, google: 0, sessions: new Set() };
      monthMap[m].total += 1;
      if (t.source === "google") monthMap[m].google += 1;
      if (t.session_id) monthMap[m].sessions.add(t.session_id);
    });
    const monthly = Object.values(monthMap)
      .sort((a, b) => b.month.localeCompare(a.month))
      .map((m) => ({ ...m, unique: m.sessions.size }));

    // Source breakdown
    const sourceMap = {};
    traffic.forEach((t) => {
      const s = t.source || "direct";
      sourceMap[s] = (sourceMap[s] || 0) + 1;
    });
    const sources = Object.entries(sourceMap).sort((a, b) => b[1] - a[1]);

    return {
      totalVisits,
      googleVisits,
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
          <h1>Traffic &amp; Enquiries</h1>
          <p>Real-time visitor analytics, Google search traffic, and WhatsApp / Call / Email leads.</p>
        </div>
        <button className="btn btn-outline" onClick={onRefresh}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <small>
            Total Pageviews <Users size={15} />
          </small>
          <strong>{stats.totalVisits}</strong>
          <span>{stats.uniqueSessions} unique visitors</span>
        </div>
        <div className="kpi-card">
          <small>
            Google Traffic <Globe size={15} />
          </small>
          <strong>{stats.googleVisits}</strong>
          <span>Organic &amp; Google referrals</span>
        </div>
        <div className="kpi-card">
          <small>
            WhatsApp &amp; Calls <MessageCircle size={15} />
          </small>
          <strong>{stats.waCount + stats.callCount}</strong>
          <span>
            {stats.waCount} WhatsApp · {stats.callCount} Calls
          </span>
        </div>
        <div className="kpi-card">
          <small>
            Email / Form Enquiries <Mail size={15} />
          </small>
          <strong>{stats.emailCount}</strong>
          <span>Total leads: {stats.totalEnq}</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <h2>Day-wise Traffic (Last 14 Days)</h2>
            <span className="badge green">Green = Google</span>
          </div>
          {stats.daily.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 14 }}>
              No visitor traffic recorded yet. Visits to your public website will appear here automatically.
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

        <div className="panel">
          <div className="panel-head">
            <h2>Month-wise &amp; Google Breakdown</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Visits</th>
                  <th>Unique</th>
                  <th>From Google</th>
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
          {stats.sources.length > 0 && (
            <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
              {stats.sources.map(([src, cnt]) => (
                <span key={src} className="badge">
                  {src}: {cnt}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Enquiries &amp; Click Leads ({filteredEnquiries.length})</h2>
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
                <th>Visitor</th>
                <th>Room / Plan</th>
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
                        {e.mobile || e.page_path}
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
