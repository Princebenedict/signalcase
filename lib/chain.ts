import { createPublicClient, createWalletClient, custom, defineChain, http, keccak256, parseAbi, toBytes } from "viem";

export const chain = defineChain({
  id: Number(process.env.NEXT_PUBLIC_CHAIN_ID || 1952),
  name: "X Layer Testnet",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: { default: { http: [process.env.NEXT_PUBLIC_RPC_URL || "https://testrpc.xlayer.tech"] } },
});
export const explorer = process.env.NEXT_PUBLIC_EXPLORER_URL || "https://www.oklink.com/xlayer-test";
export const registry = (process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || "") as `0x${string}`;
export const chainReady = /^0x[0-9a-fA-F]{40}$/.test(registry);

export const abi = parseAbi([
  "function register(bytes32 idKey, bytes32 fileHash)",
  "function withdraw(bytes32 idKey)",
  "function get(bytes32 idKey) view returns ((bytes32 fileHash, address owner, uint64 registeredAt, bool withdrawn))",
  "function check(bytes32 idKey, bytes32 fileHash) view returns (bool)",
  "event Registered(bytes32 indexed idKey, bytes32 fileHash, address indexed owner)",
]);

export const idKey = (id: string) => keccak256(toBytes(id));
export const publicClient = createPublicClient({ chain, transport: http() });

export async function registerOnChain(evidenceId: string, sha256: string): Promise<string> {
  const eth = (window as any).ethereum;
  if (!eth) throw new Error("No browser wallet found. Install a wallet that supports X Layer.");
  const wallet = createWalletClient({ chain, transport: custom(eth) });
  const [account] = await wallet.requestAddresses();
  try { await wallet.switchChain({ id: chain.id }); } catch { await wallet.addChain({ chain }); }
  return wallet.writeContract({ address: registry, abi, functionName: "register", args: [idKey(evidenceId), `0x${sha256}`], account });
}

export async function readRecord(evidenceId: string) {
  const r = await publicClient.readContract({ address: registry, abi, functionName: "get", args: [idKey(evidenceId)] });
  if (r.owner === "0x0000000000000000000000000000000000000000") return null;
  let tx: string | null = null;
  try {
    const logs = await publicClient.getContractEvents({ address: registry, abi, eventName: "Registered", args: { idKey: idKey(evidenceId) }, fromBlock: 0n });
    tx = logs[0]?.transactionHash ?? null;
  } catch {}
  return { ...r, tx };
}
