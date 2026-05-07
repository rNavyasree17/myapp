import { useState, useEffect, useRef } from "react";

// ─── In-Memory Database ─────────────────────────────────────────────────────
const DB = {
  users: [
    { id: 1, username: "admin", password: "admin123", role: "admin" },
    { id: 2, username: "john", password: "pass123", role: "user" },
  ],
  profiles: [
    { userId: 2, name: "John Doe", dob: "1995-06-15", place: "New York" },
  ],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function calcAge(dob) {
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --surface: #111118;
    --card: #16161f;
    --border: #2a2a3a;
    --accent: #6c63ff;
    --accent2: #ff6584;
    --green: #00e5a0;
    --red: #ff4757;
    --text: #f0f0f8;
    --muted: #7a7a9a;
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); min-height: 100vh; }

  /* ── Layout ── */
  .app { min-height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
  .app::before {
    content: ''; position: fixed; inset: 0; z-index: 0;
    background: radial-gradient(ellipse 80% 60% at 20% 10%, #6c63ff22 0%, transparent 60%),
                radial-gradient(ellipse 60% 50% at 80% 90%, #ff658422 0%, transparent 60%);
    pointer-events: none;
  }
  .page { position: relative; z-index: 1; width: 100%; max-width: 480px; padding: 24px; animation: fadeUp .4s ease; }
  .page.wide { max-width: 900px; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

  /* ── Card ── */
  .card {
    background: var(--card); border: 1px solid var(--border);
    border-radius: 20px; padding: 40px;
    box-shadow: 0 24px 64px #00000055, 0 0 0 1px #ffffff08 inset;
  }
  .card-sm { padding: 28px; }

  /* ── Logo / Header ── */
  .logo { font-family: var(--font-head); font-size: 28px; font-weight: 800; letter-spacing: -1px; margin-bottom: 6px; }
  .logo span { color: var(--accent); }
  .subtitle { color: var(--muted); font-size: 14px; margin-bottom: 32px; }
  .page-title { font-family: var(--font-head); font-size: 22px; font-weight: 700; margin-bottom: 4px; }

  /* ── Form ── */
  .field { margin-bottom: 18px; }
  .field label { display: block; font-size: 12px; font-weight: 500; color: var(--muted); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 8px; }
  .field input, .field select {
    width: 100%; padding: 13px 16px; background: var(--surface);
    border: 1px solid var(--border); border-radius: 12px; color: var(--text);
    font-family: var(--font-body); font-size: 15px; outline: none; transition: border-color .2s, box-shadow .2s;
  }
  .field input:focus, .field select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px #6c63ff22; }
  .field input::placeholder { color: var(--muted); }

  /* ── Buttons ── */
  .btn {
    width: 100%; padding: 14px; border-radius: 12px; border: none; cursor: pointer;
    font-family: var(--font-head); font-size: 15px; font-weight: 700; letter-spacing: .03em;
    transition: transform .15s, box-shadow .15s, filter .15s;
  }
  .btn:active { transform: scale(.98); }
  .btn-primary { background: var(--accent); color: #fff; box-shadow: 0 4px 20px #6c63ff44; }
  .btn-primary:hover { filter: brightness(1.15); box-shadow: 0 4px 30px #6c63ff66; }
  .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); margin-top: 10px; }
  .btn-ghost:hover { border-color: var(--accent); color: var(--text); }
  .btn-danger { background: var(--red); color: #fff; }
  .btn-sm { width: auto; padding: 8px 18px; font-size: 13px; border-radius: 8px; }

  /* ── Alerts ── */
  .alert { padding: 12px 16px; border-radius: 10px; font-size: 13.5px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
  .alert-error { background: #ff475718; border: 1px solid #ff475740; color: #ff8090; }
  .alert-success { background: #00e5a018; border: 1px solid #00e5a040; color: var(--green); }
  .alert-info { background: #6c63ff18; border: 1px solid #6c63ff40; color: #a0a0ff; }

  /* ── Link row ── */
  .link-row { text-align: center; margin-top: 20px; font-size: 14px; color: var(--muted); }
  .link { color: var(--accent); cursor: pointer; font-weight: 500; background: none; border: none; font-family: inherit; font-size: inherit; }
  .link:hover { text-decoration: underline; }

  /* ── Age Result ── */
  .age-result {
    margin-top: 24px; padding: 24px; border-radius: 16px;
    background: var(--surface); border: 1px solid var(--border); text-align: center;
    animation: pop .3s cubic-bezier(.34,1.56,.64,1);
  }
  @keyframes pop { from { transform: scale(.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .age-big { font-family: var(--font-head); font-size: 56px; font-weight: 800; line-height: 1; }
  .age-label { color: var(--muted); font-size: 13px; text-transform: uppercase; letter-spacing: .1em; margin-bottom: 4px; }
  .vote-badge {
    display: inline-flex; align-items: center; gap: 6px; margin-top: 16px;
    padding: 8px 20px; border-radius: 100px; font-family: var(--font-head);
    font-size: 14px; font-weight: 700; letter-spacing: .05em;
  }
  .vote-yes { background: #00e5a022; border: 1px solid #00e5a055; color: var(--green); }
  .vote-no { background: #ff475722; border: 1px solid #ff475755; color: var(--red); }

  /* ── Admin Dashboard ── */
  .dash-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
  .dash-title { font-family: var(--font-head); font-size: 26px; font-weight: 800; }
  .dash-subtitle { color: var(--muted); font-size: 14px; }
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; }
  .stat-num { font-family: var(--font-head); font-size: 32px; font-weight: 800; }
  .stat-label { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: .08em; margin-top: 2px; }
  .stat-num.green { color: var(--green); }
  .stat-num.red { color: var(--red); }
  .stat-num.accent { color: var(--accent); }

  /* ── Table ── */
  .table-wrap { overflow-x: auto; border-radius: 14px; border: 1px solid var(--border); }
  table { width: 100%; border-collapse: collapse; }
  thead { background: var(--surface); }
  th { padding: 12px 18px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .1em; color: var(--muted); font-weight: 600; }
  td { padding: 14px 18px; font-size: 14px; border-top: 1px solid var(--border); }
  tr:hover td { background: #ffffff04; }
  .avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--accent); display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-head); font-size: 12px; font-weight: 700; margin-right: 10px; vertical-align: middle; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 700; letter-spacing: .05em; }
  .badge-green { background: #00e5a022; color: var(--green); border: 1px solid #00e5a040; }
  .badge-red { background: #ff475722; color: var(--red); border: 1px solid #ff475740; }
  .badge-blue { background: #6c63ff22; color: #a0a0ff; border: 1px solid #6c63ff40; }

  /* ── Navbar ── */
  .navbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
  .nav-user { display: flex; align-items: center; gap: 10px; }
  .nav-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; font-family: var(--font-head); font-size: 13px; font-weight: 700; }
  .nav-name { font-weight: 500; font-size: 14px; }
  .nav-role { font-size: 11px; color: var(--muted); }

  /* ── Divider ── */
  .divider { height: 1px; background: var(--border); margin: 20px 0; }

  /* ── Empty ── */
  .empty { text-align: center; padding: 48px 0; color: var(--muted); }
  .empty-icon { font-size: 40px; margin-bottom: 12px; }

  /* ── Tabs ── */
  .tabs { display: flex; gap: 4px; background: var(--surface); border-radius: 12px; padding: 4px; margin-bottom: 24px; border: 1px solid var(--border); }
  .tab { flex: 1; padding: 10px; border-radius: 8px; border: none; cursor: pointer; background: transparent; color: var(--muted); font-family: var(--font-head); font-size: 13px; font-weight: 600; transition: all .2s; }
  .tab.active { background: var(--accent); color: #fff; box-shadow: 0 2px 12px #6c63ff44; }

  /* ── Section ── */
  .section-title { font-family: var(--font-head); font-size: 16px; font-weight: 700; margin-bottom: 16px; }
`;

// ─── Inject Styles ────────────────────────────────────────────────────────────
function StyleInjector() {
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);
  return null;
}

// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin, onSwitch }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = () => {
    setError("");
    if (!form.username || !form.password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    setTimeout(() => {
      const user = DB.users.find(
        (u) => u.username.toLowerCase() === form.username.toLowerCase() && u.password === form.password
      );
      if (user) { onLogin(user); }
      else { setError("Invalid username or password. Please try again."); }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="app">
      <div className="page">
        <div className="card">
          <div className="logo">Civic<span>ID</span></div>
          <div className="subtitle">Voter Eligibility Management System</div>

          {error && <div className="alert alert-error">⚠ {error}</div>}

          <div className="field">
            <label>Username</label>
            <input name="username" placeholder="Enter your username" value={form.username} onChange={handle} onKeyDown={e => e.key === "Enter" && submit()} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" name="password" placeholder="Enter your password" value={form.password} onChange={handle} onKeyDown={e => e.key === "Enter" && submit()} />
          </div>

          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? "Verifying..." : "Sign In →"}
          </button>

          <div className="alert alert-info" style={{ marginTop: 20, marginBottom: 0 }}>
            <div>
              <strong>Demo Credentials</strong><br />
              Admin: <code>admin / admin123</code> &nbsp;|&nbsp; User: <code>john / pass123</code>
            </div>
          </div>

          <div className="link-row">
            Don't have an account?{" "}
            <button className="link" onClick={onSwitch}>Create one</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Register Page ────────────────────────────────────────────────────────────
function RegisterPage({ onSwitch }) {
  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = () => {
    setMsg({});
    if (!form.username || !form.password || !form.confirm) { setMsg({ type: "error", text: "All fields are required." }); return; }
    if (form.password.length < 6) { setMsg({ type: "error", text: "Password must be at least 6 characters." }); return; }
    if (form.password !== form.confirm) { setMsg({ type: "error", text: "Passwords do not match." }); return; }
    const exists = DB.users.find((u) => u.username.toLowerCase() === form.username.toLowerCase());
    if (exists) { setMsg({ type: "error", text: "Username already taken. Choose another." }); return; }

    const newUser = { id: Date.now(), username: form.username, password: form.password, role: "user" };
    DB.users.push(newUser);
    setMsg({ type: "success", text: "Account created! You can now sign in." });
    setForm({ username: "", password: "", confirm: "" });
  };

  return (
    <div className="app">
      <div className="page">
        <div className="card">
          <div className="logo">Civic<span>ID</span></div>
          <div className="subtitle">Create your account</div>

          {msg.text && <div className={`alert alert-${msg.type}`}>{msg.type === "error" ? "⚠" : "✓"} {msg.text}</div>}

          <div className="field">
            <label>Username</label>
            <input name="username" placeholder="Choose a username" value={form.username} onChange={handle} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" name="password" placeholder="Min. 6 characters" value={form.password} onChange={handle} />
          </div>
          <div className="field">
            <label>Confirm Password</label>
            <input type="password" name="confirm" placeholder="Repeat your password" value={form.confirm} onChange={handle} onKeyDown={e => e.key === "Enter" && submit()} />
          </div>

          <button className="btn btn-primary" onClick={submit}>Create Account →</button>
          <button className="btn btn-ghost" onClick={onSwitch}>← Back to Sign In</button>
        </div>
      </div>
    </div>
  );
}

// ─── User Dashboard ───────────────────────────────────────────────────────────
function UserDashboard({ user, onLogout }) {
  const existing = DB.profiles.find((p) => p.userId === user.id);
  const [form, setForm] = useState(existing ? { name: existing.name, dob: existing.dob, place: existing.place } : { name: "", dob: "", place: "" });
  const [result, setResult] = useState(existing ? { age: calcAge(existing.dob), submitted: true } : null);
  const [msg, setMsg] = useState("");

  const handle = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    setForm(updated);
    if (updated.dob) setResult({ age: calcAge(updated.dob), submitted: false });
    else setResult(null);
  };

  const submit = () => {
    if (!form.name || !form.dob || !form.place) { setMsg("Please fill in all fields."); return; }
    const idx = DB.profiles.findIndex((p) => p.userId === user.id);
    const profile = { userId: user.id, ...form };
    if (idx >= 0) DB.profiles[idx] = profile; else DB.profiles.push(profile);
    setResult({ age: calcAge(form.dob), submitted: true });
    setMsg("");
  };

  const age = result?.age ?? null;
  const eligible = age !== null && age >= 18;

  return (
    <div className="app" style={{ alignItems: "flex-start", padding: "32px 0" }}>
      <div className="page" style={{ padding: "24px" }}>
        <div className="card">
          <div className="navbar">
            <div>
              <div className="logo" style={{ marginBottom: 0 }}>Civic<span>ID</span></div>
              <div className="subtitle" style={{ marginBottom: 0 }}>Voter Portal</div>
            </div>
            <div className="nav-user">
              <div>
                <div className="nav-name">{user.username}</div>
                <div className="nav-role">User</div>
              </div>
              <div className="nav-avatar">{getInitials(user.username)}</div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 0, width: "auto" }} onClick={onLogout}>Out</button>
            </div>
          </div>

          <div className="section-title">Your Details</div>
          {msg && <div className="alert alert-error">⚠ {msg}</div>}

          <div className="field">
            <label>Full Name</label>
            <input name="name" placeholder="e.g. Jane Doe" value={form.name} onChange={handle} />
          </div>
          <div className="field">
            <label>Date of Birth</label>
            <input type="date" name="dob" value={form.dob} onChange={handle} max={new Date().toISOString().split("T")[0]} />
          </div>
          <div className="field">
            <label>Place / City</label>
            <input name="place" placeholder="e.g. Mumbai" value={form.place} onChange={handle} />
          </div>

          <button className="btn btn-primary" onClick={submit}>Submit & Save →</button>

          {result !== null && (
            <div className="age-result">
              <div className="age-label">Your Current Age</div>
              <div className="age-big" style={{ color: eligible ? "var(--green)" : "var(--red)" }}>{age}</div>
              <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>years old</div>
              <div className={`vote-badge ${eligible ? "vote-yes" : "vote-no"}`}>
                {eligible ? "✓ Eligible to Vote" : "✗ Not Yet Eligible"}
              </div>
              {result.submitted && <div className="alert alert-success" style={{ marginTop: 16, marginBottom: 0, justifyContent: "center" }}>Profile saved successfully!</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
function AdminDashboard({ user, onLogout }) {
  const [tab, setTab] = useState("users");
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const nonAdminUsers = DB.users.filter((u) => u.role !== "admin");
  const profiles = DB.profiles;
  const totalEligible = profiles.filter((p) => calcAge(p.dob) >= 18).length;
  const totalNotEligible = profiles.length - totalEligible;

  const deleteUser = (id) => {
    const idx = DB.users.findIndex(u => u.id === id);
    if (idx >= 0) DB.users.splice(idx, 1);
    const pidx = DB.profiles.findIndex(p => p.userId === id);
    if (pidx >= 0) DB.profiles.splice(pidx, 1);
    refresh();
  };

  return (
    <div className="app" style={{ alignItems: "flex-start", padding: "32px 0" }}>
      <div className="page wide" style={{ padding: "24px" }}>
        <div className="card">
          <div className="dash-header">
            <div>
              <div className="logo" style={{ marginBottom: 4 }}>Civic<span>ID</span> <span style={{ fontSize: 14, color: "var(--accent2)", fontWeight: 600 }}>Admin</span></div>
              <div className="dash-subtitle">Manage users & voter eligibility records</div>
            </div>
            <div className="nav-user">
              <div style={{ textAlign: "right" }}>
                <div className="nav-name">{user.username}</div>
                <div className="nav-role" style={{ color: "var(--accent2)" }}>Administrator</div>
              </div>
              <div className="nav-avatar" style={{ background: "var(--accent2)" }}>{getInitials(user.username)}</div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 0, width: "auto" }} onClick={onLogout}>Logout</button>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-num accent">{DB.users.length - 1}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-num green">{totalEligible}</div>
              <div className="stat-label">Eligible Voters</div>
            </div>
            <div className="stat-card">
              <div className="stat-num red">{totalNotEligible}</div>
              <div className="stat-label">Not Eligible</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button className={`tab ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>All Users</button>
            <button className={`tab ${tab === "profiles" ? "active" : ""}`} onClick={() => setTab("profiles")}>Profiles & Eligibility</button>
          </div>

          {/* Users Tab */}
          {tab === "users" && (
            <>
              <div className="section-title">Registered Users</div>
              {nonAdminUsers.length === 0 ? (
                <div className="empty"><div className="empty-icon">👥</div>No users registered yet.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th>Profile</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nonAdminUsers.map((u) => {
                        const hasProfile = DB.profiles.find((p) => p.userId === u.id);
                        return (
                          <tr key={u.id}>
                            <td>
                              <span className="avatar" style={{ background: `hsl(${u.id * 47 % 360},60%,50%)` }}>{getInitials(u.username)}</span>
                              {u.username}
                            </td>
                            <td><span className="badge badge-blue">User</span></td>
                            <td>{hasProfile ? <span className="badge badge-green">Submitted</span> : <span className="badge badge-red">Pending</span>}</td>
                            <td>
                              <button className="btn btn-danger btn-sm" onClick={() => { if (window.confirm(`Delete ${u.username}?`)) deleteUser(u.id); }}>Delete</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* Profiles Tab */}
          {tab === "profiles" && (
            <>
              <div className="section-title">Voter Eligibility Records</div>
              {profiles.length === 0 ? (
                <div className="empty"><div className="empty-icon">📋</div>No profile data submitted yet.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Date of Birth</th>
                        <th>Place</th>
                        <th>Age</th>
                        <th>Eligibility</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profiles.map((p, i) => {
                        const age = calcAge(p.dob);
                        const elig = age >= 18;
                        return (
                          <tr key={i}>
                            <td>
                              <span className="avatar" style={{ background: `hsl(${i * 89 % 360},60%,50%)` }}>{getInitials(p.name)}</span>
                              {p.name}
                            </td>
                            <td>{new Date(p.dob).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td>
                            <td>{p.place}</td>
                            <td><strong style={{ fontFamily: "var(--font-head)", fontSize: 16 }}>{age}</strong></td>
                            <td>
                              <span className={`badge ${elig ? "badge-green" : "badge-red"}`}>
                                {elig ? "✓ Eligible" : "✗ Not Eligible"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("login"); // login | register
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = (user) => setCurrentUser(user);
  const handleLogout = () => { setCurrentUser(null); setView("login"); };

  return (
    <>
      <StyleInjector />
      {currentUser ? (
        currentUser.role === "admin"
          ? <AdminDashboard user={currentUser} onLogout={handleLogout} />
          : <UserDashboard user={currentUser} onLogout={handleLogout} />
      ) : view === "login" ? (
        <LoginPage onLogin={handleLogin} onSwitch={() => setView("register")} />
      ) : (
        <RegisterPage onSwitch={() => setView("login")} />
      )}
    </>
  );
}
