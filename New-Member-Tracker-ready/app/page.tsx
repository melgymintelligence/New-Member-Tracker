"use client";

import { useEffect, useMemo, useState } from "react";

type Member = {
  id: number;
  name: string;
  type: string;
  week: number;
  days: number;
  ksEnd: string;
  status: string;
  attendance1: number | null;
  attendance2: number | null;
  attendance3: number | null;
  attendance4: number | null;
  outreachBy: string;
  method: string;
  notes: string;
  segment: string;
  updatedAt: string;
};

const staff = ["Harry", "Jakob", "Mitch", "Ram"];
const methods = ["💬 Text", "📞 Call", "📧 Email", "🤝 In person"];
const statuses = [
  "Needs follow-up",
  "Conversation started",
  "Pending Waiver",
  "Straight to Membership",
  "Rolled Over",
  "Not Rolled Over",
  "Extended",
];

const categories = [
  { key: "All Members", short: "ALL", label: "All Members", detail: "Complete new-member roster" },
  { key: "Priorities", short: "!", label: "Priorities", detail: "Needs action" },
  { key: "1-Week Trials", short: "1W", label: "1-Week Trials", detail: "Due or overdue" },
  { key: "Straight to Membership", short: "SM", label: "Straight to Membership", detail: "Nurture" },
  { key: "Week 4", short: "W4", label: "Week 4", detail: "Final conversation" },
  { key: "Week 3", short: "W3", label: "Week 3", detail: "Start conversations" },
  { key: "Week 2", short: "W2", label: "Week 2", detail: "Monitor" },
  { key: "Week 1", short: "W1", label: "Week 1", detail: "Just started" },
  { key: "Coming Soon", short: "→", label: "Coming Soon", detail: "Not yet started" },
] as const;

const rosterSections = [
  { segment: "Due this week", code: "1W", label: "1-Week Trials", detail: "Due this week or overdue" },
  { segment: "Membership nurture", code: "SM", label: "Straight to Membership", detail: "Nurture while the trial is active" },
  { segment: "Final conversation", code: "W4", label: "Week 4", detail: "Final status and rollover conversation" },
  { segment: "Start conversations", code: "W3", label: "Week 3", detail: "Approaching — start conversations" },
  { segment: "Monitor", code: "W2", label: "Week 2", detail: "Monitor attendance and experience" },
  { segment: "Just started", code: "W1", label: "Week 1", detail: "Just started — focus on experience" },
  { segment: "Coming soon", code: "→", label: "Coming Soon", detail: "Not yet started" },
  { segment: "Extended or paused", code: "Ⅱ", label: "Extended / Paused", detail: "Not in the active wave" },
] as const;

function attendanceTone(value: number | null) {
  if (value === null) return "empty";
  if (value === 0) return "danger";
  if (value >= 4) return "good";
  return "warm";
}

function priority(member: Member) {
  if (member.week >= 4 && !member.status) return 0;
  if ((member.attendance4 ?? member.attendance3 ?? member.attendance2 ?? member.attendance1 ?? 0) === 0) return 1;
  if (member.status === "Pending Waiver") return 2;
  return 3;
}

function matchesCategory(member: Member, category: string) {
  if (category === "All Members") return true;
  if (category === "Priorities") {
    return priority(member) < 3 && member.status !== "Extended" && member.week > 0;
  }
  if (category === "Coming Soon") return member.week === 0 || member.days < 0;
  if (category === "Straight to Membership") return member.status === "Straight to Membership";
  if (category === "1-Week Trials") {
    return member.type === "1-Wk Trial" && member.status !== "Straight to Membership";
  }
  if (member.status === "Extended" || member.status === "Straight to Membership") return false;
  if (member.type === "1-Wk Trial") return false;
  return category === `Week ${member.week}`;
}

export default function Home() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All Members");
  const [selected, setSelected] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [draft, setDraft] = useState<Partial<Member>>({});

  async function loadMembers() {
    try {
      const response = await fetch("/api/members");
      const data = (await response.json()) as { members?: Member[]; error?: string };
      if (!response.ok) throw new Error(data.error || "Could not load members");
      setMembers(data.members || []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load members");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMembers();
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...members]
      .filter((member) => {
        const matchesSearch =
          !needle ||
          member.name.toLowerCase().includes(needle) ||
          member.status.toLowerCase().includes(needle) ||
          member.outreachBy.toLowerCase().includes(needle);
        if (!matchesSearch) return false;
        return matchesCategory(member, filter);
      })
      .sort((a, b) => priority(a) - priority(b) || b.week - a.week);
  }, [members, query, filter]);

  const attention = members.filter((member) => priority(member) < 3).length;
  const finalTalks = members.filter((member) => member.week >= 4).length;
  const rolledOver = members.filter((member) =>
    ["Rolled Over", "Straight to Membership"].includes(member.status),
  ).length;
  const comingSoon = members.filter((member) => member.week === 0 || member.days < 0).length;
  const activePipeline = members.filter(
    (member) =>
      member.week > 0 &&
      member.days >= 0 &&
      member.status !== "Extended" &&
      !["Rolled Over", "Not Rolled Over"].includes(member.status),
  ).length;
  const oneWeekTrials = members.filter(
    (member) => member.type === "1-Wk Trial" && member.status !== "Straight to Membership",
  ).length;
  const activeCategory = categories.find((category) => category.key === filter) ?? categories[0];

  function openMember(member: Member) {
    setSelected(member);
    setDraft(member);
  }

  async function saveMember() {
    if (!selected) return;
    setSaving(true);
    try {
      const response = await fetch("/api/members", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: selected.id, ...draft }),
      });
      const data = (await response.json()) as { member?: Member; error?: string };
      if (!response.ok || !data.member) throw new Error(data.error || "Update failed");
      setMembers((current) =>
        current.map((member) => (member.id === data.member?.id ? data.member : member)),
      );
      setSelected(data.member);
      setDraft(data.member);
      setToast(`${data.member.name} updated`);
      window.setTimeout(() => setToast(""), 2600);
    } catch (caught) {
      setToast(caught instanceof Error ? caught.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function quickAttendance(member: Member, value: number) {
    const field = `attendance${Math.max(1, Math.min(4, member.week || 1))}`;
    const next = { ...member, [field]: value };
    setMembers((current) => current.map((item) => (item.id === member.id ? next : item)));
    const response = await fetch("/api/members", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: member.id, [field]: value }),
    });
    if (!response.ok) {
      setMembers((current) => current.map((item) => (item.id === member.id ? member : item)));
      setToast("Could not save attendance");
    }
  }

  function renderMemberRow(member: Member) {
    const attendance = [
      member.attendance1,
      member.attendance2,
      member.attendance3,
      member.attendance4,
    ];

    return (
      <article className="table-row member-row" key={member.id}>
        <button className="member-name" onClick={() => openMember(member)}>
          <span className={`member-avatar w${Math.min(member.week, 4)}`}>
            {member.name.slice(0, 2).toUpperCase()}
          </span>
          <span><strong>{member.name}</strong><small>{member.type} · ends {member.ksEnd}</small></span>
        </button>
        <div className="stage">
          <span>{member.week === 0 ? "Not started" : `Week ${member.week}`}</span>
          <div>
            <i className={member.week >= 1 ? "done" : ""} />
            <i className={member.week >= 2 ? "done" : ""} />
            <i className={member.week >= 3 ? "done" : ""} />
            <i className={member.week >= 4 ? "done" : ""} />
          </div>
        </div>
        <div className="attendance">
          {attendance.map((value, index) => (
            <button
              key={index}
              className={attendanceTone(value)}
              title={`Week ${index + 1} attendance`}
              onClick={() => quickAttendance(member, value === null ? 1 : Math.min(9, value + 1))}
            >
              {value ?? "–"}
            </button>
          ))}
        </div>
        <div className="outreach">
          <strong>{member.outreachBy || "Unassigned"}</strong>
          <small>{member.method || "No contact logged"}</small>
        </div>
        <div>
          <span className={`status ${member.status ? "set" : "open"}`}>
            {member.status || "Needs follow-up"}
          </span>
        </div>
        <button className="edit" aria-label={`Edit ${member.name}`} onClick={() => openMember(member)}>›</button>
      </article>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-logo" src="/urban-muaythai-logo.png" alt="Urban Muaythai" />
          <div>
            <strong>Urban Muaythai</strong>
            <span>Team workspace</span>
          </div>
        </div>

        <nav aria-label="Main navigation">
          <button
            className={filter === "Priorities" ? "nav-item active" : "nav-item"}
            onClick={() => setFilter("Priorities")}
          >
            <span>⌁</span> Reach out <b>{attention}</b>
          </button>
          <button
            className={filter === "All Members" ? "nav-item active" : "nav-item"}
            onClick={() => setFilter("All Members")}
          >
            <span>◎</span> Members <b>{members.length}</b>
          </button>
          <button className="nav-item"><span>▥</span> Attendance</button>
          <button className="nav-item"><span>↗</span> Reports</button>
        </nav>

        <div className="sidebar-bottom">
          <a
            href="https://docs.google.com/spreadsheets/d/1RzZW1fI-7QRkiDHNBWkOJpbeDZ6GsFl7LrfM2uJP5Lc/edit?gid=2087519853"
            target="_blank"
            rel="noreferrer"
          >
            Open source sheet ↗
          </a>
          <div className="profile">
            <div className="avatar">GT</div>
            <div><strong>Team member</strong><span>Urban Muaythai</span></div>
            <span className="more">•••</span>
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">24–30 July 2026 · Reporting week</p>
            <h1>New member overview</h1>
            <p className="subtitle">The big picture of every new member and every active conversation.</p>
          </div>
          <div className="top-actions">
            <div className="sync"><i /> Live workspace</div>
            <button className="primary" onClick={() => filtered[0] && openMember(filtered[0])}>
              + Log outreach
            </button>
          </div>
        </header>

        <section className="owner-summary" aria-label="New member overview">
          <article className="owner-card total">
            <span>Total new members</span>
            <strong>{members.length}</strong>
            <small>complete tracked roster</small>
          </article>
          <article className="owner-card">
            <span>Active pipeline</span>
            <strong>{activePipeline}</strong>
            <small>members currently progressing</small>
          </article>
          <article className="owner-card">
            <span>1-Week Trials</span>
            <strong>{oneWeekTrials}</strong>
            <small>due or being followed up</small>
          </article>
          <article className="owner-card">
            <span>Coming soon</span>
            <strong>{comingSoon}</strong>
            <small>members not yet started</small>
          </article>
        </section>

        <section className="pipeline" aria-label="Member priorities and stages">
          <div className="pipeline-heading">
            <div>
              <p className="eyebrow">Member pipeline</p>
              <h2>Choose a group</h2>
            </div>
            <div className="headline-metrics">
              <span><b>{activePipeline}</b> in pipeline</span>
              <span><b>{attention}</b> need action</span>
              <span><b>{finalTalks}</b> final talks</span>
              <span><b>{rolledOver}</b> rollover path</span>
            </div>
          </div>
          <div className="category-grid">
            {categories.map((category) => {
              const count = members.filter((member) => matchesCategory(member, category.key)).length;
              return (
                <button
                  key={category.key}
                  className={filter === category.key ? "category-card active" : "category-card"}
                  onClick={() => setFilter(category.key)}
                >
                  <span className="category-code">{category.short}</span>
                  <span className="category-copy">
                    <strong>{category.label}</strong>
                    <small>{category.detail}</small>
                  </span>
                  <b className="category-count">{count}</b>
                </button>
              );
            })}
          </div>
        </section>

        <section className="tracker">
          <div className="tracker-heading">
            <div>
              <p className="eyebrow">{activeCategory.detail}</p>
              <h2>{activeCategory.label}</h2>
              <p>{filtered.length} members in this group, ordered by priority.</p>
            </div>
            <div className="controls">
              <label className="search">
                <span>⌕</span>
                <input
                  aria-label="Search members"
                  placeholder="Search members or staff…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Loading the team workspace…</div>
          ) : error ? (
            <div className="empty-state error">{error}</div>
          ) : filter === "All Members" ? (
            <div className="sectioned-roster">
              {rosterSections.map((section) => {
                const sectionMembers = filtered.filter(
                  (member) => member.segment === section.segment,
                );
                if (!sectionMembers.length) return null;

                return (
                  <section className="roster-section" key={section.segment}>
                    <header className="roster-section-head">
                      <span className="roster-code">{section.code}</span>
                      <div>
                        <h3>{section.label}</h3>
                        <p>{section.detail}</p>
                      </div>
                      <b>{sectionMembers.length}</b>
                    </header>
                    <div className="table-wrap">
                      <div className="table-row table-head">
                        <span>Member</span><span>Stage</span><span>Attendance</span><span>Last outreach</span><span>Status</span><span />
                      </div>
                      {sectionMembers.map(renderMemberRow)}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="table-wrap">
              <div className="table-row table-head">
                <span>Member</span><span>Stage</span><span>Attendance</span><span>Last outreach</span><span>Status</span><span />
              </div>
              {filtered.map(renderMemberRow)}
            </div>
          )}
        </section>
      </section>

      {selected && (
        <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
          <aside className="drawer" aria-label={`Update ${selected.name}`}>
            <div className="drawer-head">
              <div>
                <p className="eyebrow">Member #{selected.id}</p>
                <h2>{selected.name}</h2>
                <p>{selected.type} · Week {selected.week} · {selected.days} days</p>
              </div>
              <button aria-label="Close" onClick={() => setSelected(null)}>×</button>
            </div>

            <div className="drawer-block">
              <label>Status
                <select value={draft.status || ""} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
                  <option value="">Needs follow-up</option>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
            </div>

            <div className="drawer-block">
              <div className="block-title"><span>Attendance</span><small>Tap a number to edit</small></div>
              <div className="attendance-editor">
                {[1, 2, 3, 4].map((week) => {
                  const key = `attendance${week}` as keyof Member;
                  const value = draft[key] as number | null | undefined;
                  return (
                    <label key={week}>W{week}
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={value ?? ""}
                        onChange={(event) => setDraft({ ...draft, [key]: event.target.value === "" ? null : Number(event.target.value) })}
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="drawer-block">
              <div className="block-title"><span>Latest outreach</span><small>Who made contact?</small></div>
              <div className="two-col">
                <label>Team member
                  <select value={draft.outreachBy || ""} onChange={(event) => setDraft({ ...draft, outreachBy: event.target.value })}>
                    <option value="">Unassigned</option>
                    {staff.map((person) => <option key={person}>{person}</option>)}
                  </select>
                </label>
                <label>Method
                  <select value={draft.method || ""} onChange={(event) => setDraft({ ...draft, method: event.target.value })}>
                    <option value="">Select method</option>
                    {methods.map((method) => <option key={method}>{method}</option>)}
                  </select>
                </label>
              </div>
            </div>

            <div className="drawer-block">
              <label>Notes
                <textarea
                  rows={5}
                  placeholder="Add context for the next team member…"
                  value={draft.notes || ""}
                  onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                />
              </label>
            </div>

            <div className="drawer-footer">
              <button className="secondary" onClick={() => setSelected(null)}>Cancel</button>
              <button className="primary save" disabled={saving} onClick={saveMember}>
                {saving ? "Saving…" : "Save update"}
              </button>
            </div>
          </aside>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
