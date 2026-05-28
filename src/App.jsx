import { useState, useEffect } from "react";

const PHASES = [
  { id: 1, name: "DIAGNOSE", weeks: "Weeks 1–2", color: "#1A3A5C", light: "#EAF2FB" },
  { id: 2, name: "DEVELOP", weeks: "Weeks 3–6", color: "#C9922A", light: "#FDF3E3" },
  { id: 3, name: "DEPLOY", weeks: "Weeks 7–10", color: "#2E7D52", light: "#E8F5EE" },
  { id: 4, name: "DECIDE", weeks: "Weeks 11–12", color: "#7B3FA0", light: "#F3EAF8" },
];

const WEEKLY_METRICS = [
  { key: "contacts", label: "Outbound Contacts", goal: 75 },
  { key: "apptSet", label: "Appointments Set", goal: 2 },
  { key: "apptHeld", label: "Appointments Held", goal: 2 },
  { key: "listings", label: "Listings Signed", goal: 1 },
  { key: "roleplays", label: "Role-Play Sessions", goal: 3 },
  { key: "debriefs", label: "Daily Debriefs Submitted", goal: 5 },
];

const GAP_TYPES = [
  { type: "Skills Gap", desc: "Wants to perform but doesn't know HOW", fix: "Intensive training, role-play, scripts, shadowing", color: "#1A3A5C" },
  { type: "Activity Gap", desc: "Knows what to do but isn't DOING enough", fix: "Accountability structure, time blocking, daily tracking", color: "#C9922A" },
  { type: "Mindset Gap", desc: "Fear, burnout, limiting beliefs, or wrong fit", fix: "Coaching conversations, external coach, potential exit", color: "#7B3FA0" },
];

const OBJECTIONS = [
  { obj: "Your commission is too high.", tip: "Respond with value, not defense. Walk through the math of what a 1% difference really costs vs. 30 extra days on market." },
  { obj: "I want to try selling it myself first.", tip: "Respect the decision, stay connected, be the obvious next call when FSBO fails." },
  { obj: "We're just looking, not ready to buy.", tip: "Fine. Ask what 'ready' looks like. Stay in touch on their timeline, not yours." },
  { obj: "I need to talk to my spouse first.", tip: "Involve the spouse now. Offer to schedule a call with both of them together." },
  { obj: "Another agent said they could get us more.", tip: "Ask to see their comps. Price the home to sell, not to list." },
  { obj: "We're going to wait until spring.", tip: "Quantify what waiting costs. Show data on current inventory vs. spring competition." },
  { obj: "We already have an agent (friend/family).", tip: "Honor the relationship. Offer to be their backup if things don't work out." },
  { obj: "Can you lower your fee if I buy and sell?", tip: "Define any adjustment clearly and in writing. Never reduce without a clear reason." },
  { obj: "We're not in a hurry.", tip: "Urgency comes from their goals, not your timeline. Find what they actually care about." },
  { obj: "I saw it online — why can't I offer less?", tip: "Explain market dynamics without embarrassing their logic. Educate with data." },
];

const DAILY_HABITS = [
  { time: "5 min", title: "Morning Affirmation / Visualization", desc: "Read goals aloud. Visualize the next appointment going perfectly. Mental rehearsal is not optional for top producers.", icon: "☀️", color: "#7B3FA0" },
  { time: "90–120 min", title: "Lead Generation Block", desc: "Calls only. Phone in hand. No email, no portal browsing, no exceptions. Protect this time aggressively.", icon: "📞", color: "#1A3A5C" },
  { time: "30 min", title: "Database Touches", desc: "Personal, intentional outreach to 10 people in your database. Not mass emails — actual human contact.", icon: "👥", color: "#2E7D52" },
  { time: "20 min", title: "Market Education", desc: "Review new listings, price reductions, and pending sales in your farm area. Know the market better than anyone.", icon: "📊", color: "#C9922A" },
  { time: "30 min", title: "Appointment Preparation", desc: "Review client files, prepare CMA, practice scripts before any appointment. Never wing a consultation.", icon: "📋", color: "#1A3A5C" },
  { time: "10 min", title: "End-of-Day Debrief", desc: "Write 3 sentences: what worked today, what didn't, and what tomorrow's #1 priority is. This closes loops and reduces anxiety.", icon: "📝", color: "#2E7D52" },
];

const emptyWeeks = () => Array.from({ length: 12 }, (_, i) => ({
  week: i + 1, contacts: "", apptSet: "", apptHeld: "", listings: "", roleplays: "", debriefs: "", notes: ""
}));

const emptyAgent = (name) => ({
  name,
  startDate: "",
  currentWeek: 1,
  gapType: null,
  objectionsPracticed: [],
  weeks: emptyWeeks(),
  createdAt: new Date().toISOString(),
});

const STORAGE_KEY = "apip_agents";

function loadAgents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveAgents(agents) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(agents)); } catch {}
}

export default function App() {
  const [agents, setAgents] = useState(loadAgents);
  const [activeAgent, setActiveAgent] = useState(null);
  const [tab, setTab] = useState("overview");
  const [newAgentName, setNewAgentName] = useState("");
  const [showNewAgent, setShowNewAgent] = useState(false);

  useEffect(() => { saveAgents(agents); }, [agents]);

  const agent = activeAgent ? agents[activeAgent] : null;

  const updateAgent = (updates) => {
    setAgents(prev => ({
      ...prev,
      [activeAgent]: { ...prev[activeAgent], ...updates }
    }));
  };

  const updateWeek = (weekNum, field, value) => {
    setAgents(prev => ({
      ...prev,
      [activeAgent]: {
        ...prev[activeAgent],
        weeks: prev[activeAgent].weeks.map(w =>
          w.week === weekNum ? { ...w, [field]: value } : w
        )
      }
    }));
  };

  const createAgent = () => {
    const name = newAgentName.trim();
    if (!name) return;
    const key = name.toLowerCase().replace(/\s+/g, "_") + "_" + Date.now();
    setAgents(prev => ({ ...prev, [key]: emptyAgent(name) }));
    setActiveAgent(key);
    setNewAgentName("");
    setShowNewAgent(false);
    setTab("overview");
  };

  const deleteAgent = (key) => {
    if (!window.confirm("Remove this agent from the dashboard? This cannot be undone.")) return;
    setAgents(prev => { const n = { ...prev }; delete n[key]; return n; });
    if (activeAgent === key) setActiveAgent(null);
  };

  const getPhaseForWeek = (w) => {
    if (w <= 2) return PHASES[0];
    if (w <= 6) return PHASES[1];
    if (w <= 10) return PHASES[2];
    return PHASES[3];
  };

  const calcProgress = (actual, goal) => {
    if (!actual || !goal) return 0;
    return Math.min(100, Math.round((parseInt(actual) / goal) * 100));
  };

  const NAV = [
    { id: "overview", label: "Overview" },
    { id: "tracker", label: "Weekly Tracker" },
    { id: "diagnosis", label: "Diagnosis" },
    { id: "objections", label: "Objections" },
    { id: "habits", label: "Daily Habits" },
  ];

  // ─── AGENT SELECTOR SCREEN ───────────────────────────────────────────────
  if (!activeAgent) {
    const agentList = Object.entries(agents);
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#F0F4F8", fontFamily: "Georgia, serif" }}>
        <div style={{ background: "linear-gradient(135deg, #1A3A5C 0%, #0F2540 100%)", padding: "40px 24px 48px" }}>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            <div style={{ color: "#C9922A", fontSize: 11, letterSpacing: 3, fontFamily: "sans-serif", fontWeight: 700, marginBottom: 12 }}>
              REAL ESTATE PERFORMANCE SYSTEM
            </div>
            <div style={{ color: "white", fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
              Agent Performance Improvement Program
            </div>
            <div style={{ color: "#94B8D4", fontSize: 15, fontFamily: "sans-serif" }}>
              Select an agent to continue, or add a new one below.
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 680, margin: "-24px auto 0", padding: "0 24px 40px" }}>
          {agentList.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              {agentList.map(([key, a]) => {
                const totalContacts = a.weeks.reduce((s, w) => s + (parseInt(w.contacts) || 0), 0);
                const totalListings = a.weeks.reduce((s, w) => s + (parseInt(w.listings) || 0), 0);
                const phase = getPhaseForWeek(a.currentWeek);
                return (
                  <div key={key} style={{
                    background: "white", borderRadius: 12, padding: "20px 24px",
                    marginBottom: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    display: "flex", alignItems: "center", gap: 16
                  }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: "50%",
                      background: phase.color, color: "white",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "sans-serif", fontWeight: 700, fontSize: 18, flexShrink: 0
                    }}>
                      {a.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: "#1A3A5C", fontSize: 16 }}>{a.name}</div>
                      <div style={{ fontFamily: "sans-serif", fontSize: 12, color: "#888", marginTop: 2 }}>
                        Week {a.currentWeek} · {phase.name} phase
                        {a.startDate && ` · Started ${a.startDate}`}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 24, fontFamily: "sans-serif", textAlign: "center" }}>
                      {[["Contacts", totalContacts], ["Listings", totalListings]].map(([l, v]) => (
                        <div key={l}>
                          <div style={{ fontWeight: 700, fontSize: 18, color: "#1A3A5C" }}>{v}</div>
                          <div style={{ fontSize: 11, color: "#999" }}>{l}</div>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => { setActiveAgent(key); setTab("overview"); }}
                      style={{
                        background: "#1A3A5C", color: "white", border: "none", borderRadius: 8,
                        padding: "10px 20px", fontFamily: "sans-serif", fontSize: 13,
                        fontWeight: 600, cursor: "pointer"
                      }}
                    >
                      Open
                    </button>
                    <button
                      onClick={() => deleteAgent(key)}
                      style={{
                        background: "transparent", color: "#CCC", border: "1px solid #EEE",
                        borderRadius: 8, padding: "10px 14px", fontFamily: "sans-serif",
                        fontSize: 13, cursor: "pointer"
                      }}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {agentList.length === 0 && !showNewAgent && (
            <div style={{
              background: "white", borderRadius: 12, padding: "40px 24px",
              textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", marginBottom: 16
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 8 }}>No agents yet</div>
              <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#888" }}>Add your first agent to get started.</div>
            </div>
          )}

          {showNewAgent ? (
            <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C", marginBottom: 16 }}>Add New Agent</div>
              <input
                autoFocus
                value={newAgentName}
                onChange={e => setNewAgentName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && createAgent()}
                placeholder="Agent's full name..."
                style={{
                  width: "100%", padding: "12px 16px", border: "1.5px solid #DDE3EA",
                  borderRadius: 8, fontFamily: "sans-serif", fontSize: 15,
                  marginBottom: 12, boxSizing: "border-box"
                }}
              />
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={createAgent}
                  style={{
                    background: "#1A3A5C", color: "white", border: "none", borderRadius: 8,
                    padding: "12px 24px", fontFamily: "sans-serif", fontSize: 14,
                    fontWeight: 600, cursor: "pointer", flex: 1
                  }}
                >
                  Create Agent Profile
                </button>
                <button
                  onClick={() => { setShowNewAgent(false); setNewAgentName(""); }}
                  style={{
                    background: "transparent", color: "#888", border: "1.5px solid #DDE3EA",
                    borderRadius: 8, padding: "12px 20px", fontFamily: "sans-serif",
                    fontSize: 14, cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowNewAgent(true)}
              style={{
                width: "100%", background: "white", color: "#1A3A5C",
                border: "2px dashed #C9922A", borderRadius: 12,
                padding: "18px 24px", fontFamily: "sans-serif", fontSize: 15,
                fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
              }}
            >
              + Add New Agent
            </button>
          )}
        </div>
      </div>
    );
  }

  // ─── AGENT DASHBOARD ─────────────────────────────────────────────────────
  const totalContacts = agent.weeks.reduce((s, w) => s + (parseInt(w.contacts) || 0), 0);
  const totalAppts = agent.weeks.reduce((s, w) => s + (parseInt(w.apptHeld) || 0), 0);
  const totalListings = agent.weeks.reduce((s, w) => s + (parseInt(w.listings) || 0), 0);
  const weeksWithData = agent.weeks.filter(w => w.contacts !== "").length;

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F0F4F8", fontFamily: "Georgia, serif" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1A3A5C 0%, #0F2540 100%)", padding: "0", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", padding: "20px 24px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button
                onClick={() => setActiveAgent(null)}
                style={{
                  background: "rgba(255,255,255,0.1)", border: "none", color: "white",
                  borderRadius: 8, padding: "8px 14px", fontFamily: "sans-serif",
                  fontSize: 13, cursor: "pointer"
                }}
              >
                ← All Agents
              </button>
              <div>
                <div style={{ color: "#C9922A", fontSize: 11, letterSpacing: 3, fontFamily: "sans-serif", fontWeight: 700, marginBottom: 2 }}>
                  AGENT PERFORMANCE PROGRAM
                </div>
                <div style={{ color: "white", fontSize: 20, fontWeight: 700 }}>{agent.name}</div>
                {agent.startDate && (
                  <div style={{ color: "#94B8D4", fontSize: 12, fontFamily: "sans-serif", marginTop: 2 }}>
                    Started {agent.startDate} · Week {agent.currentWeek} of 12
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 20, fontFamily: "sans-serif" }}>
              {[["Total Contacts", totalContacts.toLocaleString()], ["Appts Held", totalAppts], ["Listings", totalListings]].map(([l, v]) => (
                <div key={l} style={{ textAlign: "center" }}>
                  <div style={{ color: "#C9922A", fontSize: 24, fontWeight: 700 }}>{v}</div>
                  <div style={{ color: "#94B8D4", fontSize: 11, letterSpacing: 1 }}>{l.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {NAV.map(n => (
              <button key={n.id} onClick={() => setTab(n.id)} style={{
                padding: "10px 20px", border: "none", cursor: "pointer",
                fontFamily: "sans-serif", fontSize: 13, fontWeight: 600,
                borderRadius: "6px 6px 0 0",
                backgroundColor: tab === n.id ? "#F0F4F8" : "transparent",
                color: tab === n.id ? "#1A3A5C" : "#94B8D4",
              }}>
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 24px" }}>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div>
            <div style={{ background: "white", borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 16 }}>Program Setup</div>
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontFamily: "sans-serif", color: "#666", display: "block", marginBottom: 6, letterSpacing: 1 }}>START DATE</label>
                  <input type="date" value={agent.startDate} onChange={e => updateAgent({ startDate: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1.5px solid #DDE3EA", borderRadius: 8, fontFamily: "sans-serif", fontSize: 14, boxSizing: "border-box" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 12, fontFamily: "sans-serif", color: "#666", display: "block", marginBottom: 6, letterSpacing: 1 }}>CURRENT WEEK</label>
                  <select value={agent.currentWeek} onChange={e => updateAgent({ currentWeek: Number(e.target.value) })}
                    style={{ width: "100%", padding: "10px 14px", border: "1.5px solid #DDE3EA", borderRadius: 8, fontFamily: "sans-serif", fontSize: 14, boxSizing: "border-box" }}>
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>Week {i + 1} — {getPhaseForWeek(i + 1).name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 16 }}>Program Phases</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
                {PHASES.map((p, i) => {
                  const endWeek = [2, 6, 10, 12][i];
                  const startWeek = [1, 3, 7, 11][i];
                  const isActive = agent.currentWeek >= startWeek && agent.currentWeek <= endWeek;
                  const isDone = agent.currentWeek > endWeek;
                  return (
                    <div key={p.id} style={{
                      background: isActive ? p.color : isDone ? "#F0F7F0" : "white",
                      border: `2px solid ${isActive ? p.color : isDone ? "#2E7D52" : "#DDE3EA"}`,
                      borderRadius: 12, padding: 20, textAlign: "center"
                    }}>
                      <div style={{ fontSize: 10, fontFamily: "sans-serif", letterSpacing: 2, color: isActive ? "rgba(255,255,255,0.7)" : isDone ? "#2E7D52" : "#999", marginBottom: 8, fontWeight: 700 }}>PHASE {p.id}</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: isActive ? "white" : isDone ? "#2E7D52" : "#1A3A5C", marginBottom: 6 }}>{p.name}</div>
                      <div style={{ fontSize: 12, fontFamily: "sans-serif", color: isActive ? "rgba(255,255,255,0.8)" : "#888" }}>{p.weeks}</div>
                      {isDone && <div style={{ marginTop: 10, fontSize: 20 }}>✓</div>}
                      {isActive && <div style={{ marginTop: 12, background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "4px 12px", fontSize: 11, fontFamily: "sans-serif", color: "white", fontWeight: 700 }}>ACTIVE</div>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 6 }}>30-Day Early Warning Indicators</div>
              <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#666", marginBottom: 18 }}>
                If any two are red at the 4-week mark, escalate program intensity immediately.
              </div>
              {[
                {
                  label: "Activity Completion Rate",
                  value: weeksWithData > 0 ? `${Math.round(agent.weeks.slice(0, Math.min(4, weeksWithData)).reduce((s, w) => s + calcProgress(w.contacts, 75), 0) / Math.min(4, weeksWithData))}%` : "No data",
                  threshold: "< 60%",
                  red: weeksWithData > 0 && agent.weeks.slice(0, Math.min(4, weeksWithData)).reduce((s, w) => s + calcProgress(w.contacts, 75), 0) / Math.min(4, weeksWithData) < 60
                },
                {
                  label: "Role-Play Attendance",
                  value: agent.weeks.slice(0, Math.min(4, weeksWithData)).reduce((s, w) => s + (parseInt(w.roleplays) || 0), 0) + " sessions",
                  threshold: "< 9 in first 4 weeks",
                  red: weeksWithData >= 3 && agent.weeks.slice(0, 4).reduce((s, w) => s + (parseInt(w.roleplays) || 0), 0) < 9
                },
                {
                  label: "Appointment Volume",
                  value: agent.weeks.slice(0, Math.min(4, weeksWithData)).reduce((s, w) => s + (parseInt(w.apptSet) || 0), 0) + " set",
                  threshold: "0 set in 2+ consecutive weeks",
                  red: weeksWithData >= 2 && agent.weeks.slice(0, 4).some((w, i, arr) => i > 0 && !parseInt(w.apptSet) && !parseInt(arr[i - 1]?.apptSet))
                },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", padding: "14px 16px",
                  background: item.red ? "#FFF0F0" : "#F7FAF7",
                  border: `1.5px solid ${item.red ? "#E57373" : "#B8D9BF"}`,
                  borderRadius: 10, marginBottom: 10, fontFamily: "sans-serif"
                }}>
                  <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: item.red ? "#D32F2F" : "#2E7D52", marginRight: 14, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 700, color: "#1A3A5C", fontSize: 14 }}>{item.label}</span>
                    <span style={{ color: "#888", fontSize: 12, marginLeft: 10 }}>Red flag: {item.threshold}</span>
                  </div>
                  <div style={{ fontWeight: 700, color: item.red ? "#D32F2F" : "#2E7D52", fontSize: 15 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRACKER */}
        {tab === "tracker" && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 8 }}>Weekly Metrics Tracker</div>
            <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#666", marginBottom: 24 }}>All data saves automatically to this agent's profile.</div>
            {agent.weeks.map(w => {
              const phase = getPhaseForWeek(w.week);
              const isCurrent = w.week === agent.currentWeek;
              return (
                <div key={w.week} style={{
                  background: "white", borderRadius: 12, marginBottom: 16,
                  border: isCurrent ? `2px solid ${phase.color}` : "2px solid transparent",
                  boxShadow: isCurrent ? `0 4px 20px ${phase.color}22` : "0 2px 8px rgba(0,0,0,0.07)",
                  overflow: "hidden"
                }}>
                  <div style={{ background: isCurrent ? phase.color : "#F0F4F8", padding: "12px 20px", display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontWeight: 700, color: isCurrent ? "white" : "#1A3A5C", fontSize: 15 }}>Week {w.week}</span>
                    <span style={{ background: isCurrent ? "rgba(255,255,255,0.2)" : phase.light, color: isCurrent ? "white" : phase.color, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontFamily: "sans-serif", fontWeight: 700, letterSpacing: 1 }}>{phase.name}</span>
                    {isCurrent && <span style={{ background: "#C9922A", color: "white", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontFamily: "sans-serif", fontWeight: 700 }}>CURRENT</span>}
                  </div>
                  <div style={{ padding: "16px 20px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 14 }}>
                      {WEEKLY_METRICS.map(m => {
                        const progress = calcProgress(w[m.key], m.goal);
                        const val = parseInt(w[m.key]) || 0;
                        const color = progress >= 80 ? "#2E7D52" : progress >= 50 ? "#C9922A" : progress > 0 ? "#D32F2F" : "#CCC";
                        return (
                          <div key={m.key} style={{ fontFamily: "sans-serif" }}>
                            <label style={{ fontSize: 11, color: "#888", letterSpacing: 0.5, display: "block", marginBottom: 4 }}>
                              {m.label.toUpperCase()} <span style={{ color: "#BBB" }}>/ {m.goal}</span>
                            </label>
                            <input type="number" min="0" value={w[m.key]} onChange={e => updateWeek(w.week, m.key, e.target.value)}
                              placeholder="0"
                              style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #DDE3EA", borderRadius: 8, fontSize: 16, fontWeight: 700, color: val > 0 ? color : "#999", boxSizing: "border-box", marginBottom: 6 }} />
                            <div style={{ background: "#EEE", borderRadius: 4, height: 6, overflow: "hidden" }}>
                              <div style={{ background: color, width: `${progress}%`, height: "100%", borderRadius: 4, transition: "width 0.4s ease" }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <textarea value={w.notes} onChange={e => updateWeek(w.week, "notes", e.target.value)}
                      placeholder="Weekly notes — what worked, what didn't, key coaching points..."
                      style={{ width: "100%", padding: "10px 14px", border: "1.5px solid #DDE3EA", borderRadius: 8, fontFamily: "sans-serif", fontSize: 13, resize: "none", height: 60, boxSizing: "border-box", color: "#333" }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* DIAGNOSIS */}
        {tab === "diagnosis" && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 8 }}>Diagnosis Framework</div>
            <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#666", marginBottom: 24 }}>Select the gap type that best describes this agent. Your selection saves automatically.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
              {GAP_TYPES.map(g => {
                const selected = agent.gapType === g.type;
                return (
                  <div key={g.type} onClick={() => updateAgent({ gapType: selected ? null : g.type })}
                    style={{ background: selected ? g.color : "white", border: `2px solid ${g.color}`, borderRadius: 12, padding: 24, cursor: "pointer", transition: "all 0.2s", boxShadow: selected ? `0 8px 24px ${g.color}44` : "0 2px 8px rgba(0,0,0,0.07)" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: selected ? "white" : g.color, marginBottom: 10 }}>{g.type}</div>
                    <div style={{ fontSize: 13, fontFamily: "sans-serif", color: selected ? "rgba(255,255,255,0.85)" : "#555", marginBottom: 12, lineHeight: 1.5 }}>{g.desc}</div>
                    {selected && <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 8, padding: 12, fontSize: 12, fontFamily: "sans-serif", color: "white", lineHeight: 1.5 }}><strong>Right Intervention:</strong> {g.fix}</div>}
                  </div>
                );
              })}
            </div>
            <div style={{ background: "white", borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C", marginBottom: 16 }}>Diagnosis Conversation Questions</div>
              {["Walk me through a typical Monday. What does your day look like from 8am?", "When did you last have a listing appointment? How did it go?", "How many people did you personally speak with last week about real estate?", "What do you think is the biggest thing holding you back right now?", "On a scale of 1–10, how confident do you feel on a listing presentation?", "If I could fix one thing for you this month, what would it be?"].map((q, i) => (
                <div key={i} style={{ display: "flex", gap: 14, padding: "12px 0", borderBottom: i < 5 ? "1px solid #F0F0F0" : "none", fontFamily: "sans-serif" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#EAF2FB", color: "#1A3A5C", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{i + 1}</div>
                  <div style={{ fontSize: 14, color: "#333", lineHeight: 1.6 }}>{q}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "#FDF3E3", border: "2px solid #C9922A", borderRadius: 12, padding: 20, fontFamily: "sans-serif" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#C9922A", letterSpacing: 1, marginBottom: 8 }}>RED FLAG</div>
              <div style={{ fontSize: 14, color: "#555", lineHeight: 1.6 }}>If the agent says <em>"I just need more leads"</em> and cannot tell you how many calls they made last week — that is an <strong>Activity gap</strong>, not a lead supply problem.</div>
            </div>
          </div>
        )}

        {/* OBJECTIONS */}
        {tab === "objections" && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 8 }}>Objection Handling Drill</div>
            <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#666", marginBottom: 24 }}>Check off each objection as the agent masters it. Progress saves automatically.</div>
            <div style={{ display: "grid", gap: 10 }}>
              {OBJECTIONS.map((o, i) => {
                const practiced = (agent.objectionsPracticed || []).includes(i);
                return (
                  <div key={i} style={{ background: practiced ? "#F0F7F0" : "white", border: `2px solid ${practiced ? "#2E7D52" : "#DDE3EA"}`, borderRadius: 12, overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
                      onClick={() => updateAgent({ objectionsPracticed: practiced ? (agent.objectionsPracticed || []).filter(x => x !== i) : [...(agent.objectionsPracticed || []), i] })}>
                      <div style={{ width: 26, height: 26, borderRadius: "50%", border: `2px solid ${practiced ? "#2E7D52" : "#DDE3EA"}`, background: practiced ? "#2E7D52" : "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "white", fontWeight: 700, fontSize: 14 }}>
                        {practiced ? "✓" : ""}
                      </div>
                      <div style={{ fontFamily: "sans-serif" }}>
                        <div style={{ fontSize: 11, color: "#999", letterSpacing: 1, marginBottom: 3 }}>OBJECTION {i + 1}</div>
                        <div style={{ fontSize: 14, fontStyle: "italic", color: practiced ? "#2E7D52" : "#1A3A5C", fontWeight: practiced ? 700 : 600 }}>"{o.obj}"</div>
                      </div>
                    </div>
                    <div style={{ padding: "12px 20px 14px 60px", fontFamily: "sans-serif", fontSize: 13, color: "#555", lineHeight: 1.6, background: "#FAFBFC", borderTop: "1px solid #F0F0F0" }}>
                      <strong style={{ color: "#1A3A5C" }}>Response Strategy: </strong>{o.tip}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 20, background: "#EAF2FB", borderRadius: 12, padding: 16, fontFamily: "sans-serif", textAlign: "center" }}>
              <span style={{ fontWeight: 700, color: "#1A3A5C", fontSize: 16 }}>{(agent.objectionsPracticed || []).length}/{OBJECTIONS.length}</span>
              <span style={{ color: "#666", fontSize: 13, marginLeft: 8 }}>objections mastered</span>
              <div style={{ background: "#DDE3EA", borderRadius: 20, height: 8, marginTop: 10, overflow: "hidden" }}>
                <div style={{ background: "#1A3A5C", width: `${((agent.objectionsPracticed || []).length / OBJECTIONS.length) * 100}%`, height: "100%", borderRadius: 20, transition: "width 0.4s ease" }} />
              </div>
            </div>
          </div>
        )}

        {/* HABITS */}
        {tab === "habits" && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A3A5C", marginBottom: 8 }}>Daily Non-Negotiables</div>
            <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#666", marginBottom: 24 }}>These habits must be installed during the program and maintained permanently after.</div>
            <div style={{ display: "grid", gap: 14 }}>
              {DAILY_HABITS.map((h, i) => (
                <div key={i} style={{ background: "white", borderRadius: 12, padding: "20px 24px", display: "flex", alignItems: "flex-start", gap: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", borderLeft: `4px solid ${h.color}` }}>
                  <div style={{ fontSize: 28, flexShrink: 0 }}>{h.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#1A3A5C" }}>{h.title}</div>
                      <div style={{ background: h.color + "20", color: h.color, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontFamily: "sans-serif", fontWeight: 700 }}>{h.time}</div>
                    </div>
                    <div style={{ fontSize: 13, fontFamily: "sans-serif", color: "#555", lineHeight: 1.6 }}>{h.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, background: "#1A3A5C", borderRadius: 12, padding: 24, color: "white" }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, color: "#C9922A" }}>TOTAL DAILY INVESTMENT</div>
              <div style={{ display: "flex", gap: 32, fontFamily: "sans-serif" }}>
                <div>
                  <div style={{ fontSize: 32, fontWeight: 700 }}>3–3.5</div>
                  <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>hours per day</div>
                </div>
                <div style={{ flex: 1, fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.7 }}>
                  Top producers protect 3–4 hours daily for income-producing activities. Underperformers fill those same hours with email, admin, and tasks that feel productive but aren't.
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
