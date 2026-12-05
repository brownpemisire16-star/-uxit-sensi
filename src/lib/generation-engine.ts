import type { SupabaseClient } from "@supabase/supabase-js";

export type GenerationInput = {
  deviceName: string;
  ram: string;
  storage: string;
  refreshRate: string;
  fireButtonSize: string;
  fingers: string;
  gyro: string;
  style: string;
  aim: string;
  cursorSpeed: string;
  touchAccommodations: string;
  switchControlLoops: string;
  scanningMode: string;
  fps: string;
  graphics: string;
  highResolution: string;
  shadow: string;
  system: string;
};

export type GenerationResult = {
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniper: number;
  freeLook: number;
  origin: "database" | "experimental";
  profileType: string | null;
  note: string;
};

export async function generateApprovedResult(
  db: SupabaseClient,
  input: GenerationInput,
): Promise<GenerationResult> {
  const deviceName = input.deviceName.trim();
  const ramNumber = Number.parseInt(input.ram, 10);
  const refreshNumber = Number.parseInt(input.refreshRate, 10);

  const { data, error } = await db
    .from("sensitivity_configs")
    .select(
      "device_name,ram_gb,refresh_rate_hz,general,red_dot,scope_2x,scope_4x,sniper,free_look,config_type,source_name",
    )
    .eq("status", "approved")
    .ilike("device_name", `%${deviceName}%`)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw new Error("Could not check approved sensitivity records.");

  const candidates = (data ?? []).filter((item) =>
    item.device_name?.trim().toLowerCase() === deviceName.toLowerCase() &&
    (item.ram_gb == null ||
      (Number.isFinite(ramNumber) && item.ram_gb === ramNumber)) &&
    (item.refresh_rate_hz == null ||
      (Number.isFinite(refreshNumber) && item.refresh_rate_hz === refreshNumber))
  );

  candidates.sort((a, b) =>
    Number(b.ram_gb != null) + Number(b.refresh_rate_hz != null) -
    Number(a.ram_gb != null) - Number(a.refresh_rate_hz != null)
  );

  const match = candidates[0];

  if (
    match &&
    [
      match.general,
      match.red_dot,
      match.scope_2x,
      match.scope_4x,
      match.sniper,
      match.free_look,
    ].every(
      (value) =>
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0 &&
        value <= 200,
    )
  ) {
    return {
      general: match.general,
      redDot: match.red_dot,
      scope2x: match.scope_2x,
      scope4x: match.scope_4x,
      sniper: match.sniper,
      freeLook: match.free_look,
      origin: "database",
      profileType: match.config_type === "tested" ? "tested" : "experimental",
      note: match.source_name
        ? `Approved database profile from ${match.source_name}.`
        : "Matched an approved database profile for this device.",
    };
  }

  let base = 175;
  const factors: string[] = [];

  if (Number.isFinite(ramNumber)) {
    if (ramNumber === 4) base -= 8;
    if (ramNumber === 6) base -= 3;
    if (ramNumber === 8) base += 3;
    if (ramNumber === 12) base += 6;
    if (ramNumber >= 16) base += 8;
    factors.push(`${ramNumber} GB RAM`);
  }

  if (Number.isFinite(refreshNumber)) {
    if (refreshNumber === 90) base += 3;
    if (refreshNumber === 120) base += 7;
    if (refreshNumber >= 144) base += 9;
    factors.push(`${refreshNumber} Hz refresh rate`);
  }

  if (input.fingers === "2") base -= 5;
  if (input.fingers === "4") base += 5;
  if (input.fingers === "5") base += 7;
  if (input.fingers === "6") base += 8;
  factors.push(`${input.fingers}-finger layout`);

  if (input.gyro === "Yes") {
    base -= 10;
    factors.push("gyro enabled");
  } else {
    factors.push("gyro disabled");
  }

  if (input.style === "Aggressive") base += 8;
  if (input.style === "Steady") base -= 7;
  factors.push(`${input.style.toLowerCase()} gameplay`);

  if (input.aim === "Fast drag") base += 7;
  if (input.aim === "Precise") base -= 4;
  factors.push(`${input.aim.toLowerCase()} aim preference`);

  const clamp = (value: number) =>
    Math.max(0, Math.min(200, Math.round(value)));

  return {
    general: clamp(base),
    redDot: clamp(base - 12),
    scope2x: clamp(base - 25),
    scope4x: clamp(base - 39),
    sniper: clamp(base - 65),
    freeLook: clamp(base - 5),
    origin: "experimental",
    profileType: null,
    note: `Experimental estimate based on: ${factors.join(", ")}. Storage is shown for reference, not used as a sensitivity measurement. These values are starting points to test and adjust in-game.`,
  };
}
