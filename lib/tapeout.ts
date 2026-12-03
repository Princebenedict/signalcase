// TapeOut circuits run on X Layer and are evaluated by a processor contract.
// This build does not call a processor: the exact eval ABI must be taken from the official
// TapeOut documentation and a circuit must be taped out on the same chain first.
export const tapeoutProcessor = process.env.NEXT_PUBLIC_TAPEOUT_PROCESSOR || "";
export const tapeoutCircuitId = process.env.NEXT_PUBLIC_TAPEOUT_CIRCUIT_ID || "";
export const tapeoutConfigured = Boolean(tapeoutProcessor && tapeoutCircuitId);
export const tapeoutNote = tapeoutConfigured
  ? "Processor and circuit are configured, but no evaluation call is wired yet. Add it from the official ABI."
  : "Not connected. Requires a taped-out validation circuit and its processor address on X Layer.";
