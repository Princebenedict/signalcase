"use client";
import { useCallback, useEffect, useState } from "react";

export type Incident = { id: string; title: string; provider: string; category: string; when: string; location: string; description: string; durationMin: number | null; device: string; connection: string; draft: boolean; demo?: boolean };
export type Measure = { id: string; incidentId: string; at: string; source: "browser-test" | "manual"; downloadMbps: number | null; uploadMbps: number | null; latencyMs: number | null; jitterMs: number | null; packetLossPct: number | null };
export type Evidence = { id: string; incidentId: string; name: string; type: string; size: number; sha256: string; uploadedAt: string; source: string; tx?: string; registeredOnChain?: boolean };
export type Case = { id: string; provider: string; complaintRef: string; description: string; status: string; incidentIds: string[]; evidenceIds: string[]; created: string; log: { at: string; text: string }[]; demo?: boolean };
export type Data = { incidents: Incident[]; measures: Measure[]; evidence: Evidence[]; cases: Case[]; profile: { provider: string; service: string; country: string } | null };

const KEY = "signalcase:v1";
const empty: Data = { incidents: [], measures: [], evidence: [], cases: [], profile: null };

export function useData() {
  const [data, setData] = useState<Data>(empty);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setData({ ...empty, ...JSON.parse(raw) }); } catch {}
    setReady(true);
  }, []);
  const update = useCallback((fn: (d: Data) => Data) => {
    setData((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  return { data, update, ready };
}
