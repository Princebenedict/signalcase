"use client";
import Link from "next/link";
import { useState } from "react";
import { useData, type Case, type Evidence, type Incident, type Measure } from "@/lib/store";
import { ref, sha256Hex } from "@/lib/hash";
import { chainReady, explorer, registerOnChain } from "@/lib/chain";
import { tapeoutNote } from "@/lib/tapeout";

const tabs = ["Overview", "Incidents", "Evidence Vault", "My Cases", "Verification", "Reports", "Settings"] as const;
const providers = ["MTN Nigeria", "Airtel Nigeria", "Globacom", "9mobile"];
const cats = ["Slow internet", "No internet", "Dropped connection", "Network interruption", "High latency", "Unstable connection", "Other"];
const statuses = ["Draft", "Submitted", "Awaiting response", "Under review", "Resolved", "Closed"];
const fmt = (s: string) => new Date(s).toLocaleString();

export default function AppPage() {
  const { data, update, ready } = useData();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const ok = (s: string) => setMsg({ t: "ok", s });
  const bad = (s: string) => setMsg({ t: "err", s });
  const [busy, setBusy] = useState("");

  if (!ready) return <div className="main"><div className="skel" style={{ width: 240 }} /></div>;
  const { incidents, evidence, cases, measures, profile } = data;
  const options = [...providers, ...(profile && !providers.includes(profile.provider) ? [profile.provider] : [])];

  /* ---------- actions ---------- */
  function saveIncident(f: FormData, draft: boolean) {
    const title = String(f.get("title") || "").trim();
    if (!title) return bad("Add a title before saving.");
    const dur = String(f.get("dur") || "");
    const inc: Incident = { id: ref("INC"), title, provider: String(f.get("provider")), category: String(f.get("cat")), when: String(f.get("when") || new Date().toISOString()), location: String(f.get("loc") || ""), description: String(f.get("desc") || ""), durationMin: dur ? Number(dur) : null, device: String(f.get("device") || ""), connection: String(f.get("conn") || ""), draft };
    update((d) => ({ ...d, incidents: [inc, ...d.incidents] }));
    ok(`${draft ? "Draft saved" : "Incident saved"}: ${inc.id}`);
  }

  async function addEvidence(file: File, incidentId: string) {
    setBusy("hash");
    try {
      const sha256 = await sha256Hex(file);
      const ev: Evidence = { id: ref("EV"), incidentId, name: file.name, type: file.type || "unknown", size: file.size, sha256, uploadedAt: new Date().toISOString(), source: "user upload (hashed in browser)" };
      update((d) => ({ ...d, evidence: [ev, ...d.evidence] }));
      ok(`Hashed ${file.name}. Reference ${ev.id}. The file itself is not stored in this build; keep your original.`);
    } catch { bad("Could not read that file."); }
    setBusy("");
  }

  async function register(e: Evidence) {
    setBusy(e.id);
    try {
      const tx = await registerOnChain(e.id, e.sha256);
      update((d) => ({ ...d, evidence: d.evidence.map((x) => (x.id === e.id ? { ...x, tx, registeredOnChain: true } : x)) }));
      ok(`Submitted to X Layer testnet. Transaction ${tx.slice(0, 12)}...`);
    } catch (er: any) { bad(er?.shortMessage || er?.message || "Registration failed."); }
    setBusy("");
  }

  async function runTest(incidentId: string) {
    setBusy("test");
    try {
      const times: number[] = [];
      for (let i = 0; i < 10; i++) { const t = performance.now(); await fetch("/api/ping", { cache: "no-store" }); times.push(performance.now() - t); }
      const sorted = [...times].sort((a, b) => a - b);
      const latency = sorted[Math.floor(sorted.length / 2)];
      const jitter = times.slice(1).reduce((s, v, i) => s + Math.abs(v - times[i]), 0) / (times.length - 1);
      const t0 = performance.now();
      const r = await fetch("/api/payload", { cache: "no-store" });
      const bytes = (await r.arrayBuffer()).byteLength;
      const mbps = (bytes * 8) / 1e6 / ((performance.now() - t0) / 1000);
      const m: Measure = { id: ref("MS"), incidentId, at: new Date().toISOString(), source: "browser-test", downloadMbps: +mbps.toFixed(2), uploadMbps: null, latencyMs: +latency.toFixed(1), jitterMs: +jitter.toFixed(1), packetLossPct: null };
      update((d) => ({ ...d, measures: [m, ...d.measures] }));
      ok("Test finished. It measures the path to this site, not your provider's whole network.");
    } catch { bad("The test could not complete. Check your connection and try again, or enter values manually."); }
    setBusy("");
  }

  function manualMeasure(f: FormData) {
    const n = (k: string) => (f.get(k) ? Number(f.get(k)) : null);
    const m: Measure = { id: ref("MS"), incidentId: String(f.get("inc") || ""), at: new Date().toISOString(), source: "manual", downloadMbps: n("dl"), uploadMbps: n("ul"), latencyMs: n("lat"), jitterMs: n("jit"), packetLossPct: n("loss") };
    if ([m.downloadMbps, m.uploadMbps, m.latencyMs, m.jitterMs, m.packetLossPct].every((v) => v === null)) return bad("Enter at least one value.");
    update((d) => ({ ...d, measures: [m, ...d.measures] }));
    ok("Manual entry saved and labelled as manual.");
  }

  function createCase(f: FormData) {
    const incIds = f.getAll("inc").map(String);
    if (!incIds.length) return bad("Link at least one incident.");
    const c: Case = { id: ref("CASE"), provider: String(f.get("provider")), complaintRef: String(f.get("cref") || ""), description: String(f.get("desc") || ""), status: "Draft", incidentIds: incIds, evidenceIds: evidence.filter((e) => incIds.includes(e.incidentId)).map((e) => e.id), created: new Date().toISOString(), log: [{ at: new Date().toISOString(), text: "Case created" }] };
    update((d) => ({ ...d, cases: [c, ...d.cases] }));
    ok(`Case created: ${c.id}`);
  }

  function setStatus(id: string, s: string) {
    update((d) => ({ ...d, cases: d.cases.map((c) => (c.id === id ? { ...c, status: s, log: [...c.log, { at: new Date().toISOString(), text: `Status set to ${s}` }] } : c)) }));
  }

  function report(c: Case) {
    const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch] as string));
    const incs = incidents.filter((i) => c.incidentIds.includes(i.id));
    const evs = evidence.filter((e) => c.evidenceIds.includes(e.id));
    const ms = measures.filter((m) => c.incidentIds.includes(m.incidentId));
    const w = window.open("", "_blank");
    if (!w) return bad("Allow pop-ups to open the report, then choose Save as PDF in the print dialog.");
    w.document.write(`<html><head><title>${esc(c.id)}</title><style>body{font:14px/1.5 Inter,Arial,sans-serif;max-width:760px;margin:32px auto;color:#16263F}h1{font-size:22px}h2{font-size:16px;border-bottom:1px solid #ddd;padding-bottom:4px;margin-top:24px}td,th{border:1px solid #ddd;padding:5px 8px;text-align:left;vertical-align:top}table{border-collapse:collapse;width:100%}code{word-break:break-all;font-size:11px}</style></head><body>
<h1>SignalCase complaint evidence report</h1><p>Case ${esc(c.id)}. Provider: ${esc(c.provider)}. Provider reference: ${esc(c.complaintRef || "none recorded")}. Status: ${esc(c.status)}. Created ${fmt(c.created)}.</p>
<p>${esc(c.description)}</p>
<h2>Incidents (user-submitted)</h2><table><tr><th>Ref</th><th>When</th><th>Category</th><th>Details</th></tr>${incs.map((i) => `<tr><td>${esc(i.id)}</td><td>${fmt(i.when)}</td><td>${esc(i.category)}</td><td>${esc(i.title)}. ${esc(i.description)}</td></tr>`).join("")}</table>
<h2>Measurements</h2>${ms.length ? `<table><tr><th>When</th><th>Source</th><th>Down Mbps</th><th>Up Mbps</th><th>Latency ms</th><th>Jitter ms</th><th>Loss %</th></tr>${ms.map((m) => `<tr><td>${fmt(m.at)}</td><td>${m.source === "browser-test" ? "Browser test (device to SignalCase server)" : "Entered manually by user"}</td><td>${m.downloadMbps ?? "-"}</td><td>${m.uploadMbps ?? "-"}</td><td>${m.latencyMs ?? "-"}</td><td>${m.jitterMs ?? "-"}</td><td>${m.packetLossPct ?? "-"}</td></tr>`).join("")}</table>` : "<p>None recorded.</p>"}
<h2>Evidence references and SHA-256 hashes</h2>${evs.length ? `<table><tr><th>Ref</th><th>File</th><th>Hash</th><th>Chain</th></tr>${evs.map((e) => `<tr><td>${esc(e.id)}</td><td>${esc(e.name)}</td><td><code>${e.sha256}</code></td><td>${e.tx ? "Commitment submitted, tx " + esc(e.tx) : "Not registered on chain"}</td></tr>`).join("")}</table>` : "<p>None attached.</p>"}
<h2>Activity</h2><ul>${c.log.map((l) => `<li>${fmt(l.at)}: ${esc(l.text)}</li>`).join("")}</ul>
<h2>Verification and disclaimers</h2><p>Hashes were computed in the user's browser. A registered commitment shows a file existed in that form when registered; it does not prove the reported service problem or who caused it. No item in this report has been independently verified by a third party. SignalCase is not a telecom provider, regulator or compensation service.</p>
<script>window.onload=()=>window.print()</script></body></html>`);
    w.document.close();
  }

  const Msg = () => (msg ? <p className={"msg " + msg.t} role="status">{msg.s}</p> : null);
  const Empty = ({ t }: { t: string }) => <div className="empty">{t}</div>;
  const incOptions = incidents.map((i) => <option key={i.id} value={i.id}>{i.id}: {i.title}</option>);

  return (
    <div className="shell">
      <nav className="side" aria-label="Main">
        <Link className="brand" href="/">SignalCase</Link>
        {tabs.map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setMsg(null); }}>{t}</button>)}
      </nav>
      <main className="main">
        {tab === "Overview" && (<>
          <h1>Overview</h1>
          <p className="lead">{profile ? `${profile.provider}, ${profile.service}.` : "Set your provider in Settings to personalize this view."}</p>
          <div className="stats">
            {[["Incidents", incidents.filter((i) => !i.draft).length], ["Open cases", cases.filter((c) => !["Resolved", "Closed"].includes(c.status)).length], ["Evidence records", evidence.length], ["On chain", evidence.filter((e) => e.registeredOnChain).length]].map(([l, v]) => <div className="card stat" key={String(l)}><b>{v}</b><span>{l}</span></div>)}
          </div>
          <div className="card"><h3>Latest measurement</h3>
            {measures[0] ? <p>{measures[0].latencyMs ?? "-"} ms latency, {measures[0].downloadMbps ?? "-"} Mbps down, {fmt(measures[0].at)} ({measures[0].source})</p> : <p>No measurements yet. Connection status is only shown after you run a test.</p>}
            {measures.filter((m) => m.downloadMbps).length > 1 && <div className="bars" aria-label="Download history">{measures.filter((m) => m.downloadMbps).slice(0, 20).reverse().map((m) => <i key={m.id} title={`${m.downloadMbps} Mbps`} style={{ height: `${Math.min(100, (m.downloadMbps! / Math.max(...measures.map((x) => x.downloadMbps || 1))) * 100)}%` }} />)}</div>}
          </div>
          <div className="row"><button className="btn" onClick={() => setTab("Incidents")}>Record an incident</button><button className="btn alt" onClick={() => setTab("Evidence Vault")}>Upload evidence</button><button className="btn alt" onClick={() => setTab("My Cases")}>Create a complaint case</button></div>
          <h3 style={{ marginTop: 28 }}>Recent incidents</h3>
          {incidents.length ? <div className="list">{incidents.slice(0, 3).map((i) => <div className="item" key={i.id}><div><b>{i.title}</b><small>{i.id} | {fmt(i.when)}</small></div><span className="tag">{i.draft ? "Draft" : i.category}</span></div>)}</div> : <Empty t="No incidents yet. Record the first one when something goes wrong." />}
        </>)}

        {tab === "Incidents" && (<>
          <h1>Network incidents</h1>
          <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const draft = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("data-draft") === "1"; saveIncident(f, draft); e.currentTarget.reset(); }}>
            <label className="full">Title<input name="title" required /></label>
            <label>Provider<select name="provider" defaultValue={profile?.provider}>{options.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label>Category<select name="cat">{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Date and time<input type="datetime-local" name="when" /></label>
            <label>Duration (minutes, if known)<input type="number" min="0" name="dur" /></label>
            <label>Location (optional)<input name="loc" /></label>
            <label>Device<input name="device" /></label>
            <label>Connection type<select name="conn"><option>Mobile data</option><option>Home broadband</option><option>Fixed wireless</option><option>Other</option></select></label>
            <label className="full">Description<textarea name="desc" rows={3} /></label>
            <div className="row" style={{ margin: 0 }}><button className="btn" type="submit">Save incident</button><button className="btn alt" type="submit" data-draft="1">Save as draft</button></div>
          </form>
          <Msg />
          {incidents.length ? <div className="list">{incidents.map((i) => (
            <div className="item" key={i.id}><div><b>{i.title}</b><small>{i.id} | {fmt(i.when)} | {i.provider} | {i.category}{i.durationMin ? ` | ${i.durationMin} min` : ""}</small><small>{i.description}</small></div>
              <div className="row" style={{ margin: 0 }}><span className={"tag" + (i.draft ? " warn" : "")}>{i.draft ? "Draft" : "Saved"}</span><button className="btn sm alt" disabled={busy === "test"} onClick={() => runTest(i.id)}>{busy === "test" ? "Testing" : "Run network test"}</button></div></div>))}</div> : <Empty t="Nothing recorded yet." />}
          <h3 style={{ marginTop: 28 }}>Measurements</h3>
          <p className="lead">The browser test reports latency, jitter and download to this site. Browsers cannot measure upload reliably or packet loss, so enter those by hand if you have them.</p>
          <form className="form" onSubmit={(e) => { e.preventDefault(); manualMeasure(new FormData(e.currentTarget)); e.currentTarget.reset(); }}>
            <label>Incident<select name="inc"><option value="">None</option>{incOptions}</select></label>
            <label>Download Mbps<input type="number" step="any" name="dl" /></label><label>Upload Mbps<input type="number" step="any" name="ul" /></label>
            <label>Latency ms<input type="number" step="any" name="lat" /></label><label>Jitter ms<input type="number" step="any" name="jit" /></label><label>Packet loss %<input type="number" step="any" name="loss" /></label>
            <div><button className="btn alt" type="submit">Save manual entry</button></div>
          </form>
          {measures.length ? <div className="list">{measures.map((m) => <div className="item" key={m.id}><div><b>{m.source === "browser-test" ? "Browser test" : "Manual entry"}</b><small>{fmt(m.at)} | {m.incidentId || "no incident"} | down {m.downloadMbps ?? "-"} | up {m.uploadMbps ?? "-"} | latency {m.latencyMs ?? "-"} | jitter {m.jitterMs ?? "-"} | loss {m.packetLossPct ?? "-"}</small></div><span className={"tag " + (m.source === "manual" ? "warn" : "good")}>{m.source === "manual" ? "User entered" : "Measured"}</span></div>)}</div> : <Empty t="No measurements yet." />}
        </>)}

        {tab === "Evidence Vault" && (<>
          <h1>Evidence vault</h1>
          <p className="lead">Each file is fingerprinted with SHA-256 on your device. This build stores the fingerprint and details only, not the file, so keep your originals.</p>
          <form className="form" onSubmit={(e) => e.preventDefault()}>
            <label>Linked incident<select id="evInc"><option value="">None</option>{incOptions}</select></label>
            <label>File<input type="file" disabled={busy === "hash"} onChange={(e) => { const f = e.target.files?.[0]; if (f) addEvidence(f, (document.getElementById("evInc") as HTMLSelectElement).value); e.target.value = ""; }} /></label>
          </form>
          <Msg />
          {evidence.length ? <div className="list">{evidence.map((e) => (
            <div className="item" key={e.id}><div><b>{e.name}</b><small>{e.id} | {e.type} | {(e.size / 1024).toFixed(1)} KB | {fmt(e.uploadedAt)} | {e.incidentId || "no incident"}</small><small className="hash">{e.sha256}</small>{e.tx && <small><a href={`${explorer}/tx/${e.tx}`} target="_blank" rel="noreferrer">Transaction</a></small>}</div>
              <div className="row" style={{ margin: 0 }}><span className={"tag " + (e.registeredOnChain ? "good" : "")}>{e.registeredOnChain ? "Commitment submitted" : "Hashed locally"}</span>{!e.registeredOnChain && <button className="btn sm alt" disabled={!chainReady || busy === e.id} onClick={() => register(e)}>{busy === e.id ? "Waiting for wallet" : "Register on X Layer"}</button>}</div></div>))}</div> : <Empty t="No evidence yet. Add a screenshot or document above." />}
          {!chainReady && <p className="msg">On-chain registration is off until a registry address is set in the environment.</p>}
        </>)}

        {tab === "My Cases" && (<>
          <h1>My cases</h1>
          {incidents.filter((i) => !i.draft).length ? (
            <form className="form" onSubmit={(e) => { e.preventDefault(); createCase(new FormData(e.currentTarget)); e.currentTarget.reset(); }}>
              <label>Provider<select name="provider">{options.map((p) => <option key={p}>{p}</option>)}</select></label>
              <label>Provider complaint reference<input name="cref" /></label>
              <label className="full">Incidents to link<select name="inc" multiple size={4}>{incidents.filter((i) => !i.draft).map((i) => <option key={i.id} value={i.id}>{i.id}: {i.title}</option>)}</select></label>
              <label className="full">Complaint description<textarea name="desc" rows={3} /></label>
              <div><button className="btn" type="submit">Create case</button></div>
            </form>) : <Empty t="Save at least one incident first, then link it to a case." />}
          <Msg />
          <div className="list">{cases.map((c) => (
            <div className="card" key={c.id}><div className="item" style={{ border: 0, padding: 0 }}><div><b>{c.id}</b><small>{c.provider} | ref {c.complaintRef || "none"} | {c.incidentIds.length} incidents | {c.evidenceIds.length} files</small></div>
              <select value={c.status} onChange={(e) => setStatus(c.id, e.target.value)} aria-label="Case status">{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
              <ul>{c.log.map((l, i) => <li key={i}><small>{fmt(l.at)}: {l.text}</small></li>)}</ul></div>))}</div>
        </>)}

        {tab === "Verification" && (<>
          <h1>Verification</h1>
          <div className="card"><h3>Public check</h3><p>Anyone can check a file against its registered fingerprint, without an account.</p><p><Link className="btn sm" href="/verify/check">Open verification page</Link></p></div>
          <div className="card" style={{ marginTop: 12 }}><h3>X Layer registry</h3><p>{chainReady ? "Connected to the configured testnet registry." : "Unavailable: no registry address configured."}</p></div>
          <div className="card" style={{ marginTop: 12 }}><h3>TapeOut validation</h3><p>{tapeoutNote}</p></div>
          {evidence.filter((e) => e.registeredOnChain).map((e) => <div className="item" key={e.id} style={{ marginTop: 10 }}><div><b>{e.name}</b><small>{e.id}</small></div><Link className="btn sm alt" href={`/verify/${encodeURIComponent(e.id)}`}>Verify</Link></div>)}
        </>)}

        {tab === "Reports" && (<>
          <h1>Reports</h1>
          <p className="lead">Opens a formatted report and the print dialog. Choose Save as PDF.</p><Msg />
          {cases.length ? <div className="list">{cases.map((c) => <div className="item" key={c.id}><div><b>{c.id}</b><small>{c.provider} | {c.status}</small></div><button className="btn sm" onClick={() => report(c)}>Generate report</button></div>)}</div> : <Empty t="Create a case to generate a report." />}
        </>)}

        {tab === "Settings" && (<>
          <h1>Settings</h1>
          <form className="form" key={profile?.provider} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const other = String(f.get("other") || "").trim(); update((d) => ({ ...d, profile: { country: String(f.get("country")), provider: other || String(f.get("provider")), service: String(f.get("service")) } })); ok("Saved."); }}>
            <label>Country<select name="country" defaultValue={profile?.country || "Nigeria"}><option>Nigeria</option></select></label>
            <label>Provider<select name="provider" defaultValue={profile?.provider}>{options.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label>Other provider (optional)<input name="other" /></label>
            <label>Service type<select name="service" defaultValue={profile?.service}><option>Mobile data</option><option>Home broadband</option><option>Fixed wireless</option><option>Other</option></select></label>
            <div><button className="btn" type="submit">Save</button></div>
          </form>
          <Msg />
          <div className="card"><h3>Your data</h3><p>Records live in this browser. Accounts and cloud storage are not part of this build.</p><p><button className="btn sm alt" onClick={() => { if (confirm("Delete all SignalCase data from this browser?")) { localStorage.removeItem("signalcase:v1"); location.reload(); } }}>Delete all local data</button></p></div>
        </>)}
      </main>
    </div>
  );
}
