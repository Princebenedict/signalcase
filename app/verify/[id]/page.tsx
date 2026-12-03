"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { chainReady, explorer, readRecord, registry } from "@/lib/chain";
import { sha256Hex } from "@/lib/hash";

type Rec = Awaited<ReturnType<typeof readRecord>>;

export default function Verify({ params }: { params: { id: string } }) {
  const [id, setId] = useState(params.id === "check" ? "" : decodeURIComponent(params.id));
  const [rec, setRec] = useState<Rec>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [local, setLocal] = useState<string | null>(null);
  const [looked, setLooked] = useState(false);

  async function lookup(v = id) {
    if (!v.trim()) return;
    setLoading(true); setErr(""); setRec(null); setLocal(null); setLooked(false);
    try { setRec(await readRecord(v.trim())); setLooked(true); }
    catch (e: any) { setErr(e?.shortMessage || e?.message || "Lookup failed."); }
    setLoading(false);
  }
  useEffect(() => { if (id && chainReady) lookup(id); /* eslint-disable-next-line */ }, []);

  const match = rec && local ? local === rec.fileHash.slice(2) : null;

  return (
    <div className="wrap" style={{ maxWidth: 720 }}>
      <nav className="nav"><Link className="brand" href="/">SignalCase</Link></nav>
      <h1 style={{ fontSize: 28 }}>Verify an evidence record</h1>
      <p className="lead">Enter an evidence reference, then add the file. Your file is hashed in this browser and is never uploaded.</p>

      {!chainReady && <div className="empty">On-chain lookup is unavailable. The registry contract address is not configured for this deployment.</div>}

      <div className="form">
        <label className="full">Evidence reference<input value={id} onChange={(e) => setId(e.target.value)} placeholder="EV-XXXXXXXX" /></label>
      </div>
      <button className="btn" disabled={!chainReady || loading || !id.trim()} onClick={() => lookup()}>{loading ? "Looking up" : "Look up record"}</button>
      {err && <p className="msg err">{err}</p>}
      {loading && <div className="list"><div className="skel" /><div className="skel" /></div>}
      {looked && !rec && <div className="empty">No record with that reference exists on this registry.</div>}

      {rec && (
        <div className="card" style={{ marginTop: 18 }}>
          <p><span className={"tag " + (rec.withdrawn ? "warn" : "good")}>{rec.withdrawn ? "Withdrawn by owner" : "Commitment found"}</span></p>
          <p>Registered: {new Date(Number(rec.registeredAt) * 1000).toLocaleString()}</p>
          <p>Fingerprint (SHA-256)</p><p className="hash">{rec.fileHash.slice(2)}</p>
          <p>Transaction: {rec.tx ? <a href={`${explorer}/tx/${rec.tx}`} target="_blank" rel="noreferrer" className="hash">{rec.tx}</a> : "not available from this RPC"}</p>
          <p>Registry: <a href={`${explorer}/address/${registry}`} target="_blank" rel="noreferrer" className="hash">{registry}</a></p>
          <label>Check a file against this record<input type="file" onChange={async (e) => { const f = e.target.files?.[0]; setLocal(f ? await sha256Hex(f) : null); }} /></label>
          {local && <p className="hash">File hash: {local}</p>}
          {match === true && !rec.withdrawn && <p className="msg ok">The file matches the registered fingerprint.</p>}
          {match === true && rec.withdrawn && <p className="msg err">The file matches, but the owner has withdrawn this record.</p>}
          {match === false && <p className="msg err">The file does not match. It differs from what was registered.</p>}
        </div>
      )}
    </div>
  );
}
