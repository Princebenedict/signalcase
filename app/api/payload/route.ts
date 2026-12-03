export const dynamic = "force-dynamic";
export async function GET() {
  const size = 2_000_000;
  const out = new Uint8Array(size);
  for (let i = 0; i < size; i += 65536) crypto.getRandomValues(out.subarray(i, Math.min(i + 65536, size)));
  return new Response(out, { headers: { "Cache-Control": "no-store", "Content-Type": "application/octet-stream" } });
}
