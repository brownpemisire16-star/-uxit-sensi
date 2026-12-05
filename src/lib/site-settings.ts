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


function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function safeText(value: unknown, fallback: string, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : fallback;
}

function safeNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.min(value, 1_000_000_000))
    : fallback;
}

function safeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function mergePlatformSettings(
  rows: Array<{ key: string; value: unknown }> | null | undefined
): PlatformSettings {
  const result = structuredClone(DEFAULT_PLATFORM_SETTINGS);

  for (const row of rows ?? []) {
    if (!row || typeof row.key !== "string") continue;

    if (row.key === "customFeatures" && Array.isArray(row.value)) {
      result.customFeatures = row.value.slice(0, 30).flatMap((item, index) => {
        if (!isRecord(item)) return [];
        const title = safeText(item.title, "", 60);
        const description = safeText(item.description, "", 240);
        if (!title || !description) return [];
        const href = safeText(item.href, "/", 160);
        return [{
          id: safeText(item.id, `custom-${index + 1}`, 48),
          title,
          description,
          href: href.startsWith("/") && !href.startsWith("//") ? href : "/",
          enabled: safeBoolean(item.enabled, true),
          price: safeNumber(item.price, 0),
        }];
      });
      continue;
    }

    if (!isRecord(row.value)) continue;
    const value = row.value;

    if (row.key === "site") {
      result.site = {
        siteTitle: safeText(value.siteTitle, result.site.siteTitle, 80),
        announcement: safeText(value.announcement, result.site.announcement, 160),
        heroTitle: safeText(value.heroTitle, result.site.heroTitle, 160),
        heroDescription: safeText(value.heroDescription, result.site.heroDescription, 500),
        footerText: safeText(value.footerText, result.site.footerText, 240),
      };
    }

    if (row.key === "pricing") {
      const currency = safeText(value.currency, result.pricing.currency, 8).toUpperCase();
      result.pricing = {
        currency: /^[A-Z]{3,8}$/.test(currency) ? currency : result.pricing.currency,
        sensitivityPrice: safeNumber(value.sensitivityPrice, result.pricing.sensitivityPrice),
        premiumPrice: safeNumber(value.premiumPrice, result.pricing.premiumPrice),
        accessCodePrice: safeNumber(value.accessCodePrice, result.pricing.accessCodePrice),
        paymentsEnabled: safeBoolean(value.paymentsEnabled, result.pricing.paymentsEnabled),
        paymentBank: safeText(value.paymentBank, result.pricing.paymentBank, 60),
        paymentAccountName: safeText(value.paymentAccountName, result.pricing.paymentAccountName, 100),
        paymentAccountNumber: safeText(value.paymentAccountNumber, result.pricing.paymentAccountNumber, 20),
      };
    }

    if (row.key === "features") {
      for (const key of Object.keys(result.features) as Array<keyof PlatformSettings["features"]>) {
        result.features[key] = safeBoolean(value[key], result.features[key]);
      }
    }

    if (row.key === "legal") {
      result.legal = {
        terms: safeText(value.terms, result.legal.terms, 15000),
        privacy: safeText(value.privacy, result.legal.privacy, 15000),
      };
    }
  }

  return result;
}
