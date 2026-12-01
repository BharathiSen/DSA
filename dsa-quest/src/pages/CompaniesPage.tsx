import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { COMPANIES, COMPANY_SOURCE, PROBLEMS, RECENCY, worldById } from "../data";
import type { Problem } from "../data/types";
import { useStore } from "../game/progress";
import { DiffTag, Medal } from "../ui/common";

const FRESHER = ["Amazon", "Microsoft", "Google", "Adobe", "Flipkart", "Zoho", "tcs", "Infosys", "Wipro", "Accenture", "Cognizant", "Capgemini", "Deloitte", "Goldman Sachs", "Walmart Labs", "PayPal", "Oracle", "Samsung", "Uber", "Atlassian", "Salesforce", "Intuit", "Swiggy", "Zomato", "PhonePe", "Paytm", "Meesho", "Razorpay", "MakeMyTrip", "Juspay", "Morgan Stanley", "JPMorgan", "Visa", "Qualcomm", "Nvidia", "Cisco", "VMware", "ServiceNow", "Directi", "Media.net", "Sprinklr", "Arcesium", "DE Shaw", "Tekion", "Myntra", "CRED", "HCL", "Tech Mahindra", "IBM", "EPAM Systems"];

export function CompaniesPage() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [onlyFresher, setOnlyFresher] = useState(false);
  const fresherSet = useMemo(() => new Set(FRESHER.map((x) => x.toLowerCase())), []);
  const list = COMPANIES.filter((c) => (!q || c.name.toLowerCase().includes(q.toLowerCase())) && (!onlyFresher || fresherSet.has(c.name.toLowerCase())));
  return (
    <div>
      <div className="kicker">🏢 company-wise prep</div>
      <h1>Which companies ask your problems?</h1>
      <p className="muted">
        Only your 145 LeetCode problems are matched (the 15 GFG/custom ones have no reliable public data). Source: <a href={`https://${COMPANY_SOURCE}`} target="_blank" rel="noreferrer">{COMPANY_SOURCE}</a> — crowd-sourced LeetCode company tags. {COMPANIES.length} companies found.
      </p>
      <div className="row gap" style={{ margin: "12px 0" }}>
        <input type="search" placeholder="Search a company (Amazon, Zoho, tcs…)" value={q} onChange={(e) => setQ(e.target.value)} style={{ minWidth: 280 }} />
        <label className="row gap small muted" style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={onlyFresher} onChange={(e) => setOnlyFresher(e.target.checked)} /> popular fresher recruiters only
        </label>
      </div>
      <div className="grid3">
        {list.slice(0, 150).map((c) => {
          const done = c.items.filter((x) => s.p[x.p.id]?.d).length;
          const pct = Math.round((done / c.items.length) * 100);
          const recent = c.items.filter((x) => x.recency <= 1).length;
          return (
            <Link key={c.name} to={`/companies/${encodeURIComponent(c.name)}`} className="card" style={{ color: "var(--text)", textDecoration: "none", padding: 14 }}>
              <div className="row gap" style={{ justifyContent: "space-between" }}>
                <b>{c.name}</b>
                <span className="tag">{c.items.length} of yours</span>
              </div>
              <div className="wprog" style={{ "--wc": pct >= 70 ? "var(--green)" : pct >= 40 ? "var(--amber)" : "var(--pink)" } as React.CSSProperties}>
                <div className="bar"><i style={{ width: `${pct}%` }} /></div>
                {pct}% ready
              </div>
              {recent > 0 && <div className="muted small" style={{ marginTop: 4 }}>🔥 {recent} asked in the last 3 months</div>}
            </Link>
          );
        })}
      </div>
      {list.length > 150 && <p className="muted small">Showing 150 of {list.length} — search to narrow down.</p>}
    </div>
  );
}

export function CompanyPage() {
  const { name = "" } = useParams();
  const c = COMPANIES.find((x) => x.name === decodeURIComponent(name));
  const s = useStore();
  const [mock, setMock] = useState<Problem[] | null>(null);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!mock) return;
    const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [mock]);
  if (!c) return <div>Company not found. <Link to="/companies">Back</Link></div>;
  const done = c.items.filter((x) => s.p[x.p.id]?.d).length;
  const startMock = () => {
    const pool = [...c.items].sort((a, b) => Number(!!s.p[a.p.id]?.d) - Number(!!s.p[b.p.id]?.d) || b.freq - a.freq).slice(0, 10);
    const pick = pool.sort(() => Math.random() - 0.5).slice(0, 2).map((x) => x.p);
    setMock(pick);
    setLeft(45 * 60);
  };
  const byWorld = new Map<string, number>();
  c.items.forEach((x) => byWorld.set(x.p.world, (byWorld.get(x.p.world) ?? 0) + 1));
  return (
    <div>
      <div className="row gap small"><Link to="/companies" className="muted">← companies</Link></div>
      <div className="whead" style={{ marginTop: 8, "--wc": "var(--cyan)" } as React.CSSProperties}>
        <h1>🏢 {c.name}</h1>
        <p className="muted">
          {c.items.length} of your {PROBLEMS.length} problems are tagged {c.name} · you've solved {done} ({Math.round((done / c.items.length) * 100)}% ready)
        </p>
        <div className="row gap">
          {[...byWorld.entries()].sort((a, b) => b[1] - a[1]).map(([w, n]) => (
            <span key={w} className="tag" style={{ color: worldById[w].color, borderColor: worldById[w].color }}>{worldById[w].icon} {worldById[w].name} ×{n}</span>
          ))}
        </div>
        <div className="row gap" style={{ marginTop: 12 }}>
          <Link className="btn primary" to={`/interview?company=${encodeURIComponent(c.name)}`}>🎤 Interview simulation for {c.name}</Link>
          <button className="btn" onClick={startMock}>🎲 Quick 45-min mock (links only)</button>
        </div>
      </div>
      {mock && (
        <div className="card" style={{ marginTop: 14, borderColor: "var(--amber)" }}>
          <div className="row gap">
            <h3 className="grow">⏱️ Mock round — {c.name}</h3>
            <span className="timer">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span>
            <button className="btn sm" onClick={() => setMock(null)}>End</button>
          </div>
          <p className="muted small">Talk out loud: clarify → brute force → optimize → code → dry run → complexity. Solve each in the Practice tab.</p>
          <div className="levels">
            {mock.map((p) => (
              <Link key={p.id} to={`/p/${p.id}?tab=practice`} className="level" target="_blank">
                <span className="grow"><b>{p.title}</b><div className="lmeta"><DiffTag d={p.diff} /></div></span>
                <span>↗</span>
              </Link>
            ))}
          </div>
          {left === 0 && <div className="bad-text">⏰ Time's up!</div>}
        </div>
      )}
      <div className="card" style={{ marginTop: 14 }}>
        <table className="tbl">
          <thead>
            <tr><th></th><th>problem</th><th>world</th><th>difficulty</th><th>frequency</th><th>last seen</th></tr>
          </thead>
          <tbody>
            {c.items.map(({ p, freq, recency }) => (
              <tr key={p.id}>
                <td><Medal st={s.p[p.id]} /></td>
                <td><Link to={`/p/${p.id}`}>{p.title}</Link> <span className="muted small">LC {p.lc}</span></td>
                <td className="small">{worldById[p.world].icon} {worldById[p.world].name}</td>
                <td><DiffTag d={p.diff} /></td>
                <td>
                  <div className="pbar" style={{ width: 90 }}><i style={{ width: `${freq}%` }} /></div>
                </td>
                <td className="small" style={{ color: recency <= 1 ? "var(--green)" : "var(--muted)" }}>{RECENCY[recency]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
