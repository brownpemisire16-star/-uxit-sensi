import { rejectCrossOriginMutation } from "@/lib/security";
import { NextResponse } from "next/server";
import { getAdminService } from "@/lib/supabase/admin-service";
import { mergePlatformSettings, type PlatformSettings } from "@/lib/site-settings";

const KEYS = ["site", "pricing", "features", "legal", "customFeatures"] as const;

function cleanSettings(input: unknown): PlatformSettings | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const text = (value: unknown, max: number, fallback = "") =>
    typeof value === "string" ? value.trim().slice(0, max) : fallback;
  const money = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(value, 1_000_000_000)) : 0;
  const bool = (value: unknown, fallback = false) => typeof value === "boolean" ? value : fallback;

  const site = raw.site && typeof raw.site === "object" ? raw.site as Record<string, unknown> : {};
  const pricing = raw.pricing && typeof raw.pricing === "object" ? raw.pricing as Record<string, unknown> : {};
  const features = raw.features && typeof raw.features === "object" ? raw.features as Record<string, unknown> : {};
  const legal = raw.legal && typeof raw.legal === "object" ? raw.legal as Record<string, unknown> : {};
  const allowedFlags = ["generator", "devices", "research", "evidence", "tools", "community", "savedProfiles", "profile", "premium", "maintenanceMode"] as const;

  const customFeatures = Array.isArray(raw.customFeatures) ? raw.customFeatures.slice(0, 30).map((item, index) => {
    const feature = item && typeof item === "object" ? item as Record<string, unknown> : {};
    const href = text(feature.href, 160, "/");
    return {
      id: text(feature.id, 48, `custom-${index + 1}`),
      title: text(feature.title, 60),
      description: text(feature.description, 240),
      href: href.startsWith("/") && !href.startsWith("//") ? href : "/",
      enabled: bool(feature.enabled, true),
      price: money(feature.price),
    };
  }).filter((item) => item.title && item.description) : [];

  const cleanFeatures = {} as PlatformSettings["features"];
  for (const key of allowedFlags) cleanFeatures[key] = bool(features[key], true);

  return {
    site: {
      siteTitle: text(site.siteTitle, 80, "UXIT SENSI"),
      announcement: text(site.announcement, 160),
      heroTitle: text(site.heroTitle, 160),
      heroDescription: text(site.heroDescription, 500),
      footerText: text(site.footerText, 240),
    },
    pricing: {
      currency: text(pricing.currency, 8, "NGN").toUpperCase() || "NGN",
      sensitivityPrice: money(pricing.sensitivityPrice),
      premiumPrice: money(pricing.premiumPrice),
      accessCodePrice: money(pricing.accessCodePrice),
      paymentsEnabled: bool(pricing.paymentsEnabled),
      paymentBank: text(pricing.paymentBank, 60, "OPay") || "OPay",
      paymentAccountName: text(pricing.paymentAccountName, 100, "Favour") || "Favour",
      paymentAccountNumber: text(pricing.paymentAccountNumber, 20, "9014279449"),
    },
    features: cleanFeatures,
    legal: {
      terms: text(legal.terms, 15000),
      privacy: text(legal.privacy, 15000),
    },
    customFeatures,
  };
}

export async function GET() {
  const auth = await getAdminService();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.error === "Not authorised." ? 401 : 503 });

  const { data, error } = await auth.db.from("platform_settings").select("key,value");
  if (error) {
    return NextResponse.json({
      error: "The control-centre database is not ready. Apply the supplied Supabase SQL migration first.",
      code: error.code,
    }, { status: 503 });
  }

  const [evidence, sensitivities, activity] = await Promise.all([
    auth.db.from("evidence_submissions").select("id", { count: "exact", head: true }),
    auth.db.from("sensitivity_configs").select("id", { count: "exact", head: true }),
    auth.db.from("admin_activity_log").select("id,action,created_at").order("created_at", { ascending: false }).limit(10),
  ]);

  if (evidence.error || sensitivities.error || activity.error) {
    return NextResponse.json(
      { error: "Could not load all control-centre statistics." },
      { status: 503 }
    );
  }

  return NextResponse.json({
    settings: mergePlatformSettings(data),
    activity: activity.data ?? [],
    stats: {
      evidenceSubmissions: evidence.count ?? 0,
      sensitivityConfigurations: sensitivities.count ?? 0,
      playerAccounts: null,
      orders: null,
      revenue: null,
    },
  });
}

export async function PUT(request: Request) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  const auth = await getAdminService();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.error === "Not authorised." ? 401 : 503 });

  try {
    const body = await request.json();
    const settings = cleanSettings(body?.settings);
    if (!settings) return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });

    const rows = KEYS.map((key) => ({
      key,
      value: settings[key],
      updated_by: auth.user.id,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await auth.db.from("platform_settings").upsert(rows, { onConflict: "key" });
    if (error) {
      return NextResponse.json({ error: "Could not save platform settings. Check that the SQL migration was applied." }, { status: 500 });
    }

    const { error: activityError } = await auth.db
      .from("admin_activity_log")
      .insert({
        actor_id: auth.user.id,
        action: "platform_settings_updated",
        details: { sections: [...KEYS] },
      });

    return NextResponse.json({
      success: true,
      settings,
      activityLogged: !activityError,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
