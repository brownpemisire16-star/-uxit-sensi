export type CustomFeature = {
  id: string;
  title: string;
  description: string;
  href: string;
  enabled: boolean;
  price: number;
};

export type PlatformSettings = {
  site: {
    siteTitle: string;
    announcement: string;
    heroTitle: string;
    heroDescription: string;
    footerText: string;
  };
  pricing: {
    currency: string;
    sensitivityPrice: number;
    premiumPrice: number;
    accessCodePrice: number;
    paymentsEnabled: boolean;
    paymentBank: string;
    paymentAccountName: string;
    paymentAccountNumber: string;
  };
  features: {
    generator: boolean;
    devices: boolean;
    research: boolean;
    evidence: boolean;
    tools: boolean;
    community: boolean;
    savedProfiles: boolean;
    profile: boolean;
    premium: boolean;
    maintenanceMode: boolean;
  };
  legal: {
    terms: string;
    privacy: string;
  };
  customFeatures: CustomFeature[];
};

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  site: {
    siteTitle: "UXIT SENSI",
    announcement: "THE SMARTER WAY TO FIND YOUR SENSI",
    heroTitle: "Find Your Perfect Sensitivity.",
    heroDescription: "Discover personalised Free Fire sensitivity recommendations built around your phone and the way you play.",
    footerText: "Built for Free Fire players. Made to help you find your settings.",
  },
  pricing: {
    currency: "NGN",
    sensitivityPrice: 3100,
    premiumPrice: 0,
    accessCodePrice: 0,
    paymentsEnabled: false,
    paymentBank: "OPay",
    paymentAccountName: "Favour",
    paymentAccountNumber: "9014279449",
  },
  features: {
    generator: true,
    devices: true,
    research: true,
    evidence: true,
    tools: true,
    community: true,
    savedProfiles: true,
    profile: true,
    premium: false,
    maintenanceMode: false,
  },
  legal: {
    terms: "Terms & Conditions\n\nWelcome to UXIT SENSI. Use the platform responsibly. Sensitivity recommendations are suggestions and are not guarantees of game performance. You are responsible for testing settings and following the rules of the games and services you use.\n\nDo not misuse the platform, submit false information, or attempt to disrupt its operation. Features may change as the platform develops.\n\nContact the platform administrator for questions about these terms.",
    privacy: "Privacy Policy\n\nUXIT SENSI currently provides public device search and sensitivity tools. The public experience does not require a player account. Information submitted through evidence forms may be stored for review and moderation.\n\nThe administrator dashboard is restricted to an approved administrator. Do not submit passwords, payment card details, or other sensitive information through general feedback fields.\n\nThis policy may be updated as platform features change. Contact the platform administrator with privacy questions.",
  },
  customFeatures: [],
};

export function mergePlatformSettings(rows: Array<{ key: string; value: unknown }> | null | undefined): PlatformSettings {
  const result: PlatformSettings = structuredClone(DEFAULT_PLATFORM_SETTINGS);
  for (const row of rows ?? []) {
    if (!row || typeof row.key !== "string" || !row.value || typeof row.value !== "object") continue;
    if (row.key === "site") result.site = { ...result.site, ...(row.value as Partial<PlatformSettings["site"]>) };
    if (row.key === "pricing") result.pricing = { ...result.pricing, ...(row.value as Partial<PlatformSettings["pricing"]>) };
    if (row.key === "features") result.features = { ...result.features, ...(row.value as Partial<PlatformSettings["features"]>) };
    if (row.key === "legal") result.legal = { ...result.legal, ...(row.value as Partial<PlatformSettings["legal"]>) };
    if (row.key === "customFeatures" && Array.isArray(row.value)) result.customFeatures = row.value as CustomFeature[];
  }
  return result;
}
