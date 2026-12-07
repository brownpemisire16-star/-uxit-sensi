"use client";

import GenerationPaymentPanel, { type GenerationPaymentRequest } from "@/components/generation-payment-panel";

import { useEffect, useMemo, useState } from "react";

type PhoneResult = {
  slug: string;
  name: string;
  url?: string;
};

type DeviceVariant = {
  region?: string;
  memory?: {
    ram_gb?: number;
    storage_gb?: number;
  };
  sim?: string;
};

type DeviceDisplay = Record<string, unknown> & {
  refresh_hz?: number;
  refresh_rate_hz?: number;
  refresh_rate?: number;
  size_inch?: number;
  size_inches?: number;
  resolution?: string;
  type?: string;
};

type DeviceRecord = {
  slug?: string;
  name?: string;
  brand?: { name?: string };
  ram_gb?: number | null;
  storage_options_gb?: number[];
  variant?: DeviceVariant;
  soc?: unknown;
  display?: DeviceDisplay;
  release_date?: string | null;
  battery_mah?: number | null;
  os?: string | null;
  verified?: boolean;
  source_urls?: string[];
};

type Settings = {
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniper: number;
  freeLook: number;
};

function readable(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (typeof value === "object") {
    const item = value as Record<string, unknown>;

    for (const key of ["name", "model", "chipset", "value"]) {
      if (
        typeof item[key] === "string" ||
        typeof item[key] === "number"
      ) {
        return String(item[key]);
      }
    }
  }

  return "";
}

function getRefreshRate(display?: DeviceDisplay): number | null {
  if (!display) return null;

  const value =
    display.refresh_hz ??
    display.refresh_rate_hz ??
    display.refresh_rate ??
    display.refreshRate;

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const match = value.match(/\d+(\.\d+)?/);
    if (match) return Number(match[0]);
  }

  return null;
}

function getDisplayDpi(display?: DeviceDisplay): number | null {
  if (!display) return null;

  const resolution = readable(display.resolution);
  const match = resolution.match(/(\d{3,5})\s*[x×]\s*(\d{3,5})/i);
  const inches = display.size_inch ?? display.size_inches;

  if (!match || typeof inches !== "number" || inches <= 0) {
    return null;
  }

  const width = Number(match[1]);
  const height = Number(match[2]);
  const dpi = Math.sqrt(width * width + height * height) / inches;

  return Number.isFinite(dpi) ? Math.round(dpi) : null;
}

function getStorage(device: DeviceRecord): number | null {
  const variantStorage = device.variant?.memory?.storage_gb;

  if (typeof variantStorage === "number") return variantStorage;

  const firstStorage = device.storage_options_gb?.[0];

  return typeof firstStorage === "number" ? firstStorage : null;
}

export default function GeneratorPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PhoneResult[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [selectedDevice, setSelectedDevice] = useState<DeviceRecord | null>(null);
  const [customDevice, setCustomDevice] = useState("");
  const [loadingDevice, setLoadingDevice] = useState(false);
  const [deviceError, setDeviceError] = useState("");

  const [ram, setRam] = useState("Not sure");
  const [storage, setStorage] = useState("Not sure");
  const [refreshRate, setRefreshRate] = useState("Not sure");
  const [fireButtonSize, setFireButtonSize] = useState("");
  const [cursorSpeed, setCursorSpeed] = useState("114");
  const [touchAccommodations, setTouchAccommodations] = useState("Off");
  const [switchControlLoops, setSwitchControlLoops] = useState("10");
  const [scanningMode, setScanningMode] = useState("Precise");
  const [fps, setFps] = useState("High");
  const [graphics, setGraphics] = useState("Ultra");
  const [highResolution, setHighResolution] = useState("High");
  const [shadow, setShadow] = useState("On");

  const [fingers, setFingers] = useState("3");
  const [gyro, setGyro] = useState("No");
  const [style, setStyle] = useState("Balanced");
  const [aim, setAim] = useState("Precise");

  const [settings, setSettings] = useState<Settings | null>(null);
  const [settingsOrigin, setSettingsOrigin] = useState<"database" | "experimental" | null>(null);
  const [profileType, setProfileType] = useState<"tested" | "experimental" | null>(null);
  const [generating, setGenerating] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState<GenerationPaymentRequest | null>(null);
  const [generationError, setGenerationError] = useState("");
  const [generationNote, setGenerationNote] = useState("");

  const deviceName = selectedDevice?.name || customDevice;
  const isAppleDevice = /ios|ipados|iphone|ipad|apple/i.test(
    `${selectedDevice?.os || ""} ${selectedDevice?.brand?.name || ""} ${deviceName}`
  );
  const searchTerm = query.trim();
  const displayDpi = getDisplayDpi(selectedDevice?.display);

  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("uxit-sensi.preferences.v1");
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.selectedDevice) setSelectedDevice(saved.selectedDevice);
        if (saved.customDevice !== undefined) setCustomDevice(saved.customDevice);
        if (saved.ram) setRam(saved.ram);
        if (saved.storage) setStorage(saved.storage);
        if (saved.refreshRate) setRefreshRate(saved.refreshRate);
        if (saved.fireButtonSize !== undefined) setFireButtonSize(saved.fireButtonSize);
        if (saved.cursorSpeed) setCursorSpeed(saved.cursorSpeed);
        if (saved.touchAccommodations) setTouchAccommodations(saved.touchAccommodations);
        if (saved.switchControlLoops) setSwitchControlLoops(saved.switchControlLoops);
        if (saved.scanningMode) setScanningMode(saved.scanningMode);
        if (saved.fps) setFps(saved.fps);
        if (saved.graphics) setGraphics(saved.graphics);
        if (saved.highResolution) setHighResolution(saved.highResolution);
        if (saved.shadow) setShadow(saved.shadow);
        if (saved.fingers) setFingers(saved.fingers);
        if (saved.gyro) setGyro(saved.gyro);
        if (saved.style) setStyle(saved.style);
        if (saved.aim) setAim(saved.aim);
      }
    } catch (error) {
      console.warn("Could not load saved UXIT SENSI preferences:", error);
    }
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    const preferences = {
      selectedDevice, customDevice, ram, storage, refreshRate, fireButtonSize,
      cursorSpeed, touchAccommodations, switchControlLoops, scanningMode,
      fps, graphics, highResolution, shadow, fingers, gyro, style, aim,
    };
    try {
      localStorage.setItem("uxit-sensi.preferences.v1", JSON.stringify(preferences));
    } catch (error) {
      console.warn("Could not save UXIT SENSI preferences:", error);
    }
  }, [
    preferencesLoaded, selectedDevice, customDevice, ram, storage, refreshRate, fireButtonSize,
    cursorSpeed, touchAccommodations, switchControlLoops, scanningMode,
    fps, graphics, highResolution, shadow, fingers, gyro, style, aim,
  ]);

  useEffect(() => {
    if (!settings || !deviceName.trim()) return;
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      deviceName,
      system: isAppleDevice ? "iOS" : "Android",
      ram,
      storage,
      refreshRate,
      fireButtonSize,
      preferences: {
        fingers, gyro, style, aim, cursorSpeed, touchAccommodations,
        switchControlLoops, scanningMode, fps, graphics, highResolution, shadow,
      },
      settings,
      origin: settingsOrigin,
      profileType,
    };
    try {
      const existing = JSON.parse(localStorage.getItem("uxit-sensi.history.v1") || "[]");
      const next = [item, ...(Array.isArray(existing) ? existing : [])].slice(0, 50);
      localStorage.setItem("uxit-sensi.history.v1", JSON.stringify(next));
    } catch (error) {
      console.warn("Could not save generation history:", error);
    }
  }, [settings]);



  function clearGeneratedResult() {
    setSettings(null);
    setSettingsOrigin(null);
    setProfileType(null);
    setGenerationError("");
    setGenerationNote("");
  }

  function applyDeviceDetails(details: DeviceRecord) {
    setSelectedDevice(details);
    setCustomDevice("");
    clearGeneratedResult();
    setSettingsOrigin(null);
    setProfileType(null);

    const detectedRam =
      details.variant?.memory?.ram_gb ?? details.ram_gb;

    setRam(
      typeof detectedRam === "number"
        ? `${detectedRam} GB`
        : "Not sure"
    );

    const detectedStorage = getStorage(details);

    setStorage(
      detectedStorage !== null
        ? `${detectedStorage} GB`
        : "Not sure"
    );

    const detectedRefresh = getRefreshRate(details.display);

    setRefreshRate(
      detectedRefresh !== null
        ? `${detectedRefresh} Hz`
        : "Not sure"
    );
  }

  useEffect(() => {
    if (searchTerm.length < 2 || selectedDevice || customDevice) {
      setResults([]);
      setLoadingSearch(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoadingSearch(true);
      setSearchError("");

      try {
        const response = await fetch(
          `/api/devices?q=${encodeURIComponent(searchTerm)}&limit=30`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Phone search is temporarily unavailable.");
        }

        const data = await response.json();

        setResults(Array.isArray(data.results) ? data.results : []);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setSearchError("Could not search the phone database. Try again.");
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSearch(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, selectedDevice, customDevice]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("device");

    if (!slug || !/^[a-zA-Z0-9-]+$/.test(slug)) return;

    const controller = new AbortController();

    async function loadLinkedDevice() {
      setLoadingDevice(true);
      setDeviceError("");
      setSearchError("");

      try {
        const response = await fetch(
          `/api/devices/${encodeURIComponent(slug!)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Device details could not be loaded.");
        }

        const details: DeviceRecord = await response.json();

        if (controller.signal.aborted) return;

        applyDeviceDetails(details);
        setQuery(details.name || slug!);
        setResults([]);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setDeviceError(
            "The selected phone could not be loaded. Search for it again below."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingDevice(false);
        }
      }
    }

    loadLinkedDevice();

    return () => controller.abort();
  }, []);

  async function chooseDevice(device: PhoneResult) {
    setQuery(device.name);
    setResults([]);
    setSearchError("");
    setDeviceError("");
    setSelectedDevice(null);
    setCustomDevice("");
    clearGeneratedResult();
    setLoadingDevice(true);

    try {
      const response = await fetch(
        `/api/devices/${encodeURIComponent(device.slug)}`
      );

      if (!response.ok) {
        throw new Error("Device details could not be loaded.");
      }

      const details: DeviceRecord = await response.json();

      applyDeviceDetails(details);
    } catch {
      setDeviceError(
        "The model was found, but its specifications could not be loaded. You can still use it as a custom entry."
      );
      setCustomDevice(device.name);
    } finally {
      setLoadingDevice(false);
    }
  }

  function useCustomDevice() {
    const name = query.trim();
    if (!name) return;

    setSelectedDevice(null);
    setCustomDevice(name);
    setResults([]);
    setSearchError("");
    setDeviceError("");
    clearGeneratedResult();
    setSettingsOrigin(null);
    setProfileType(null);
    setRam("Not sure");
    setStorage("Not sure");
    setRefreshRate("Not sure");
  }

  async function generateSensi() {
    const currentDeviceName = deviceName.trim();

    if (!currentDeviceName || generating) return;

    if (!fireButtonSize) {
      setGenerationError("Please select your Fire Button Size before generating.");
      return;
    }

    setGenerating(true);
    setGenerationError("");
    setGenerationNote("");
    setSettings(null);
    setSettingsOrigin(null);
    setProfileType(null);
    setPaymentRequest(null);

    try {
      const configuration = {
        deviceName: currentDeviceName,
        ram,
        storage,
        refreshRate,
        fireButtonSize,
        fingers,
        gyro,
        style,
        aim,
        cursorSpeed,
        touchAccommodations,
        switchControlLoops,
        scanningMode,
        fps,
        graphics,
        highResolution,
        shadow,
        system: isAppleDevice ? "iOS" : "Android",
      };

      const response = await fetch("/api/generation-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(configuration),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create the payment request.");
      }

      if (!data.token) {
        throw new Error("The payment request did not return a secure token.");
      }

      const details = data.paymentDetails || data.payment || data;

      setPaymentRequest({
        token: data.token,
        amount: Number(data.payment?.amount_ngn ?? data.amount ?? details.amount ?? 3100),
        bank: String(details.bank ?? details.bankName ?? data.bank ?? "OPay"),
        accountName: String(
          details.accountName ?? details.account_name ?? data.accountName ?? "Favour"
        ),
        accountNumber: String(
          details.accountNumber ??
          details.account_number ??
          data.accountNumber ??
          "9014279449"
        ),
      });
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : "Could not start the payment request. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }

  function handleApprovedPayment(result: {
    general: number;
    redDot: number;
    scope2x: number;
    scope4x: number;
    sniper: number;
    freeLook: number;
    origin: "database" | "experimental";
    profileType: "tested" | "experimental" | null;
    note: string;
  }) {
    setSettings({
      general: isAppleDevice
        ? result.general
        : Math.min(200, Math.max(180, result.general)),
      redDot: isAppleDevice
        ? result.redDot
        : Math.min(200, Math.max(180, result.redDot)),
      scope2x: result.scope2x,
      scope4x: result.scope4x,
      sniper: result.sniper,
      freeLook: result.freeLook,
    });
    setSettingsOrigin(result.origin);
    setProfileType(result.profileType);
    setGenerationNote(result.note);
    setGenerationError("");
    setPaymentRequest(null);
  }

  const settingRows: { key: keyof Settings; label: string }[] = [
    { key: "general", label: "General" },
    { key: "redDot", label: "Red Dot" },
    { key: "scope2x", label: "2X Scope" },
    { key: "scope4x", label: "4X Scope" },
    { key: "sniper", label: "Sniper Scope" },
    { key: "freeLook", label: "Free Look" },
  ];

  const deviceSpecs = useMemo(() => {
    if (!selectedDevice) return [];

    const display = selectedDevice.display || {};
    const detectedRefresh = getRefreshRate(display);
    const detectedStorage = getStorage(selectedDevice);
    const detectedRam =
      selectedDevice.variant?.memory?.ram_gb ??
      selectedDevice.ram_gb;

    const specs: [string, string][] = [
      ["Brand", selectedDevice.brand?.name || ""],
      [
        "Detected RAM",
        typeof detectedRam === "number" ? `${detectedRam} GB` : "",
      ],
      [
        "Detected storage",
        detectedStorage !== null ? `${detectedStorage} GB` : "",
      ],
      ["Processor", readable(selectedDevice.soc)],
      ["Display", readable(display.type)],
      [
        "Screen size",
        typeof display.size_inch === "number"
          ? `${display.size_inch} inches`
          : typeof display.size_inches === "number"
            ? `${display.size_inches} inches`
            : "",
      ],
      ["Resolution", readable(display.resolution)],
      [
        "Refresh rate",
        detectedRefresh !== null ? `${detectedRefresh} Hz` : "",
      ],
      ["Operating system", selectedDevice.os || ""],
      [
        "Battery",
        typeof selectedDevice.battery_mah === "number"
          ? `${selectedDevice.battery_mah} mAh`
          : "",
      ],
      ["Region", selectedDevice.variant?.region || ""],
      ["SIM", selectedDevice.variant?.sim || ""],
      ["Release date", selectedDevice.release_date || ""],
    ];

    return specs.filter((item) => item[1]);
  }, [selectedDevice]);


  function saveConfiguration() {
    if (!settings || !deviceName.trim()) return;
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      deviceName,
      system: isAppleDevice ? "iOS" : "Android",
      ram,
      storage,
      refreshRate,
      fireButtonSize,
      preferences: {
        fingers, gyro, style, aim, cursorSpeed, touchAccommodations,
        switchControlLoops, scanningMode, fps, graphics, highResolution, shadow,
      },
      settings,
      origin: settingsOrigin,
      profileType,
    };
    try {
      const existing = JSON.parse(localStorage.getItem("uxit-sensi.saved.v1") || "[]");
      const next = Array.isArray(existing) ? existing : [];
      next.unshift(item);
      localStorage.setItem("uxit-sensi.saved.v1", JSON.stringify(next.slice(0, 100)));
      window.alert("Configuration saved. Open Saved Profiles to view it.");
    } catch (error) {
      console.error("Could not save configuration:", error);
      window.alert("Could not save this configuration. Check your browser storage.");
    }
  }

function copySettings() {
    if (!settings) return;

    const system = isAppleDevice ? "iOS" : "Android";
    const sensitivity = [
      `- 2x Scope: ${settings.scope2x}`,
      `- 4x Scope: ${settings.scope4x}`,
      `- Free Look: ${settings.freeLook}`,
      `- General: ${settings.general}`,
      `- Red Dot: ${settings.redDot}`,
      `- Sniper Scope: ${settings.sniper}`,
    ];

    const screenSize = selectedDevice?.display?.size_inch ??
      selectedDevice?.display?.size_inches;
    const detectedRefresh = getRefreshRate(selectedDevice?.display);
    const screenDescription =
      typeof screenSize === "number"
        ? `${screenSize}-inch screen`
        : "screen specifications not fully available";
    const refreshDescription =
      detectedRefresh !== null ? `${detectedRefresh}Hz` : "refresh rate not listed";

    const isXiaomiFamily = /xiaomi|redmi|poco/i.test(
      `${selectedDevice?.brand?.name || ""} ${deviceName}`
    );

    const androidDpi = "Not specified — keep your current Minimum Width setting";

    const deviceOptions = isAppleDevice
      ? [
          `- Cursor Speed: ${cursorSpeed}`,
          `- Touch Accommodations: ${touchAccommodations}`,
          `- Switch Control Loops: ${switchControlLoops}`,
          `- Scanning Mode: ${scanningMode}`,
          "- Haptic Touch: Fast",
        ]
      : [
          `- DPI: ${androidDpi}`,
          "- Pointer Speed: Max",
          "- Animations: 0.5x",
          isXiaomiFamily
            ? "- Game Turbo: On"
            : "- Game Mode: Enable the built-in gaming mode if available",
        ];

    const graphicsOptions = [
      `- FPS: ${fps}`,
      `- Graphics: ${graphics}`,
      `- High Resolution: ${highResolution}`,
      `- Shadow: ${shadow}`,
    ];

    const proTips = isAppleDevice
      ? [
          `- ${deviceName}: ${screenDescription}, ${refreshDescription}. Treat these sensitivity values as starting points and adjust after testing.`,
          "- Keep thumb friction comfortable (use a suitable screen protector or gaming finger sleeves if needed).",
          "- Use small, controlled drag movements and practise in Training Ground.",
          "- Keep iOS accessibility options at settings that feel comfortable; they are not required for Free Fire aiming.",
          "- If aim stops below the target, adjust General slightly. If it overshoots, reduce it slightly.",
        ]
      : [
          `- ${deviceName}: ${screenDescription}, ${refreshDescription}. Use the generated General sensitivity as a starting point and test it on your device.`,
          "- Keep thumb friction comfortable (use a suitable screen protector or gaming finger sleeves if needed).",
          "- Practise controlled diagonal and vertical drags in Training Ground to find the movement that suits your device.",
          isXiaomiFamily
            ? "- Turn on Game Turbo before playing if it is available on your device."
            : "- Enable your phone's built-in Game Mode or Game Booster if available.",
          "- If aim stops below the target, adjust General slightly. If it overshoots, reduce it slightly.",
        ];

    const text = [
      "🔥 _UXIT SENSI PREMIUM CONFIG_ 🔥",
      "",
      "📱 _DEVICE INFORMATION_",
      `- Model: ${deviceName}`,
      `- System: ${system}`,
      ...(isAppleDevice
        ? [`- Cursor Speed: ${cursorSpeed}`]
        : [`- DPI: ${androidDpi}`]),
      `- Fire Button Size: ${fireButtonSize}%`,
      "",
      "🎯 _SENSITIVITY SETTINGS (0-200)_",
      ...sensitivity,
      "",
      isAppleDevice
        ? "⚙️ _SYSTEM / iOS OPTIONS_"
        : "⚙️ _ANDROID / DEVELOPER OPTIONS_",
      ...deviceOptions,
      "",
      "🎮 _IN-GAME GRAPHICS & CONTROLS_",
      ...graphicsOptions,
      "",
      "💡 _PRO TIPS_",
      ...proTips,
      "",
      "📞 _PREMIUM SUPPORT_",
      "Direct: +234 916 124 9880",
      "",
      "(Generated by UXIT Sensi web)",
    ].join("\n");

    navigator.clipboard?.writeText(text);
  }

  const ramOptions = [
    "Not sure",
    "2 GB",
    "3 GB",
    "4 GB",
    "6 GB",
    "8 GB",
    "12 GB",
    "16 GB",
    "18 GB",
    "24 GB",
    "32 GB",
  ];

  const storageOptions = [
    "Not sure",
    "16 GB",
    "32 GB",
    "64 GB",
    "128 GB",
    "256 GB",
    "512 GB",
    "1024 GB",
    "2048 GB",
  ];

  const refreshOptions = [
    "Not sure",
    "60 Hz",
    "75 Hz",
    "90 Hz",
    "120 Hz",
    "144 Hz",
    "165 Hz",
    "180 Hz",
    "240 Hz",
  ];

  return (
    <main className="min-h-screen bg-[#ffffff] px-4 py-10 text-[#10213a]">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-[#087bff]">
            UXIT SENSI
          </p>

          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Sensitivity Generator
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#718198] sm:text-base">
            Identify your exact Android or iPhone model, choose your
            gameplay preferences and generate a starting sensitivity
            profile for Free Fire.
          </p>
        </div>

        <section className="rounded-3xl border border-[#dce8f5] bg-[#ffffff] p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <label className="mb-2 block text-sm font-bold">
              Search your phone model
            </label>

            <div className="relative">
              <input
                disabled={generating} value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedDevice(null);
                  setCustomDevice("");
                  clearGeneratedResult();
                  setDeviceError("");
                }}
                placeholder="Search any iPhone or Android model..."
                autoComplete="off"
                className="w-full rounded-2xl border border-[#29414c] bg-[#f7faff] px-4 py-4 text-sm outline-none transition focus:border-[#087bff] focus:ring-4 focus:ring-[#087bff]/10"
              />

              {loadingSearch && (
                <p className="mt-2 text-xs text-[#087bff]">
                  Searching the international phone database...
                </p>
              )}

              {searchError && (
                <p className="mt-2 text-xs text-red-600">{searchError}</p>
              )}

              {searchTerm.length === 1 && (
                <p className="mt-2 text-xs text-[#8191a5]">
                  Type at least 2 characters to search.
                </p>
              )}

              {results.length > 0 && (
                <div className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-[#dce8f5] bg-[#ffffff] p-2 shadow-xl">
                  {results.map((device) => (
                    <button
                      key={device.slug}
                      type="button"
                      onClick={() => chooseDevice(device)}
                      className="flex w-full flex-col rounded-xl px-3 py-3 text-left hover:bg-[#eaf4ff]"
                    >
                      <span className="font-semibold text-[#10213a]">
                        {device.name}
                      </span>
                      <span className="mt-1 break-all text-xs text-[#8191a5]">
                        Record: {device.slug}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchTerm.length >= 2 &&
                !loadingSearch &&
                !searchError &&
                results.length === 0 &&
                !selectedDevice &&
                !customDevice && (
                  <div className="mt-2 rounded-xl border border-[#dce8f5] bg-[#ffffff] p-3">
                    <p className="text-sm text-[#718198]">
                      No matching model found in the current database.
                    </p>
                    <button
                      type="button"
                      onClick={useCustomDevice}
                      className="mt-2 text-sm font-bold text-[#087bff] hover:underline"
                    >
                      Use &quot;{searchTerm}&quot; as a custom device
                    </button>
                  </div>
                )}
            </div>

            {loadingDevice && (
              <p className="mt-3 text-sm text-[#087bff]">
                Identifying exact model and variant...
              </p>
            )}

            {deviceError && (
              <p className="mt-3 text-xs text-amber-700">{deviceError}</p>
            )}

            {deviceName && !loadingDevice && (
              <div className="mt-3 rounded-xl bg-[#edf6ff] p-3 text-sm">
                <p>
                  <span className="font-semibold text-[#087bff]">
                    Selected device:
                  </span>{" "}
                  {deviceName}
                </p>

                {selectedDevice && (
                  <>
                    <p className="mt-1 break-all text-xs text-[#718198]">
                      Exact database record: {selectedDevice.slug}
                    </p>

                    <p className="mt-1 text-xs text-[#718198]">
                      Source verification:{" "}
                      {selectedDevice.verified
                        ? "Marked verified by source"
                        : "Not marked verified by source"}
                    </p>

                    {deviceSpecs.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {deviceSpecs.map(([label, value]) => (
                          <div
                            key={label}
                            className="rounded-lg bg-[#ffffff] p-2"
                          >
                            <p className="text-xs text-[#8191a5]">{label}</p>
                            <p className="mt-1 break-words text-xs font-bold text-[#c8d7dc]">
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedDevice.source_urls?.length ? (
                      <a
                        href={selectedDevice.source_urls[0]}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-xs text-[#087bff] underline"
                      >
                        View device source
                      </a>
                    ) : null}
                  </>
                )}

                {customDevice && (
                  <p className="mt-1 text-xs text-[#718198]">
                    Custom entry · specifications have not been verified.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mb-6">
            <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-[#087bff]">
              Device variant
            </h2>

            <p className="mb-4 text-xs leading-5 text-[#718198]">
              Detected values are filled from the selected database record.
              Adjust them if your exact phone variant is different.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-bold">RAM</label>
                <select
                  disabled={generating} value={ram}
                  onChange={(event) => {
                    setRam(event.target.value);
                    clearGeneratedResult();
                  }}
                  className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]"
                >
                  {!ramOptions.includes(ram) && (
                    <option>{ram}</option>
                  )}
                  {ramOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Storage
                </label>
                <select
                  disabled={generating} value={storage}
                  onChange={(event) => { setStorage(event.target.value); clearGeneratedResult(); }}
                  className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]"
                >
                  {!storageOptions.includes(storage) && (
                    <option>{storage}</option>
                  )}
                  {storageOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Refresh rate
                </label>
                <select
                  disabled={generating} value={refreshRate}
                  onChange={(event) => {
                    setRefreshRate(event.target.value);
                    clearGeneratedResult();
                  }}
                  className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]"
                >
                  {!refreshOptions.includes(refreshRate) && (
                    <option>{refreshRate}</option>
                  )}
                  {refreshOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Fire Button Size <span className="text-red-400">*Required</span>
                </label>
                <select
                  required
                  disabled={generating}
                  value={fireButtonSize}
                  onChange={(event) => {
                    setFireButtonSize(event.target.value);
                    clearGeneratedResult();
                  }}
                  className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]"
                >
                  <option value="">Select Fire Button Size</option>
                  {Array.from({ length: 15 }, (_, i) => String(30 + i * 5)).map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {isAppleDevice ? (
            <div className="mb-6">
              <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-[#087bff]">
                iPhone / iOS settings
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">Cursor Speed</label>
                  <select disabled={generating} value={cursorSpeed} onChange={(event) => { setCursorSpeed(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    {Array.from({ length: 201 }, (_, i) => String(i)).map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Touch Accommodations</label>
                  <select disabled={generating} value={touchAccommodations} onChange={(event) => { setTouchAccommodations(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>Off</option>
                    <option>On</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Switch Control Loops</label>
                  <select disabled={generating} value={switchControlLoops} onChange={(event) => { setSwitchControlLoops(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    {["1", "2", "3", "5", "10"].map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Scanning Mode</label>
                  <select disabled={generating} value={scanningMode} onChange={(event) => { setScanningMode(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>Precise</option>
                    <option>Automatic</option>
                    <option>Manual</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">FPS</label>
                  <select disabled={generating} value={fps} onChange={(event) => { setFps(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>High</option>
                    <option>Ultra</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Graphics</label>
                  <select disabled={generating} value={graphics} onChange={(event) => { setGraphics(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>Smooth</option>
                    <option>Standard</option>
                    <option>High</option>
                    <option>Ultra</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">High Resolution</label>
                  <select disabled={generating} value={highResolution} onChange={(event) => { setHighResolution(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>Off</option>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Shadow</label>
                  <select disabled={generating} value={shadow} onChange={(event) => { setShadow(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>On</option>
                    <option>Off</option>
                  </select>
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#718198]">
                iOS accessibility options are copied as selected preferences; they are not required Free Fire performance settings.
              </p>
            </div>
          ) : (
            <div className="mb-6">
              <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-[#087bff]">
                Gameplay preferences
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">Number of fingers</label>
                  <select disabled={generating} value={fingers} onChange={(event) => { setFingers(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    {["2", "3", "4", "5", "6"].map((value) => <option key={value} value={value}>{value} fingers</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Do you use gyroscope?</label>
                  <select disabled={generating} value={gyro} onChange={(event) => { setGyro(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>No</option>
                    <option>Yes</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Gameplay style</label>
                  <select disabled={generating} value={style} onChange={(event) => { setStyle(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>Balanced</option>
                    <option>Aggressive</option>
                    <option>Steady</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">Aim preference</label>
                  <select disabled={generating} value={aim} onChange={(event) => { setAim(event.target.value); clearGeneratedResult(); }} className="w-full rounded-xl border border-[#29414c] bg-[#ffffff] p-3 text-sm outline-none focus:border-[#087bff]">
                    <option>Precise</option>
                    <option>Fast drag</option>
                    <option>Balanced</option>
                  </select>
                </div>
              </div>
            </div>
          )}
          {generationError && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {generationError}
            </p>
          )}

          <button
            type="button"
            onClick={generateSensi}
            disabled={!deviceName || loadingDevice || generating}
            className="w-full rounded-2xl bg-[#087bff] px-5 py-4 text-sm font-black tracking-wider text-[#ffffff] transition hover:bg-[#0564dc] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {generating ? "GENERATING..." : settings ? "GENERATE AGAIN" : "GENERATE SENSI"}
          </button>
        </section>

        {paymentRequest && (
    <GenerationPaymentPanel
      request={paymentRequest}
      onApproved={handleApprovedPayment}
    />
  )}

  {settings && (
          <section className="mt-6 rounded-3xl border border-[#d5e2f0] bg-[#edf6ff]/50 p-5 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#087bff]">
                Your starting profile
              </p>

              <h2 className="mt-1 text-2xl font-black">{deviceName}</h2>

              <p className="mt-1 text-xs text-[#718198]">
                {ram} RAM · {storage} storage · {refreshRate}
              </p>

              <p className="mt-2 text-xs leading-5 text-[#718198]">
                {settingsOrigin === "database"
                  ? `Approved database profile · ${profileType === "tested" ? "Tested" : "Experimental"}`
                  : "Experimental algorithm-generated values. These are starting suggestions, not verified device-specific settings."}
              </p>
            </div>

            {generationNote && (
              <p className="mb-4 rounded-xl border border-[#d5e2f0] bg-[#ffffff] p-3 text-xs leading-5 text-[#b2c3ca]">
                {generationNote}
              </p>
            )}

            <div className="mb-4 rounded-2xl border border-[#d5e2f0] bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#087bff]">
                {isAppleDevice ? "iOS display information" : "Estimated display DPI"}
              </p>
              <p className="mt-2 text-3xl font-black text-[#087bff]">
                {isAppleDevice
                  ? "Not applicable"
                  : displayDpi !== null
                    ? `${displayDpi} DPI`
                    : "Unavailable"}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#718198]">
                {isAppleDevice
                  ? "iPhone and iPad do not use an Android-style adjustable DPI setting."
                  : displayDpi !== null
                    ? "Estimated physical screen density from the device resolution and screen size. This is not a recommended Android display-scaling change."
                    : "Screen resolution or size is missing from the device catalogue, so a reliable estimate cannot be calculated. Keep your current display setting."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {settingRows.map((row) => (
                <div
                  key={row.key}
                  className="rounded-2xl border border-[#d5e2f0] bg-[#ffffff] p-4"
                >
                  <p className="text-xs font-semibold text-[#718198]">
                    {row.label}
                  </p>

                  <p className="mt-2 text-3xl font-black text-[#087bff]">
                    {settings[row.key]}
                  </p>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#263b45]">
                    <div
                      className="h-full rounded-full bg-[#087bff]"
                      style={{
                        width: `${(settings[row.key] / 200) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={copySettings}
              className="mt-5 w-full rounded-xl border border-[#d5e2f0] bg-[#ffffff] px-4 py-3 text-sm font-bold text-[#087bff] hover:bg-[#eaf4ff]"
            >
              COPY SENSITIVITY SETTINGS
            </button>

            <button
              type="button"
              onClick={saveConfiguration}
              className="mt-3 w-full rounded-xl bg-[#087bff] px-4 py-3 text-sm font-black text-[#ffffff] hover:bg-[#0564dc]"
            >
              SAVE CONFIGURATION
            </button>
          </section>
        )}

        <p className="mx-auto mt-6 max-w-xl text-center text-xs leading-5 text-[#8191a5]">
          Phone catalogue data is provided by TechAPI and may be incomplete.
          Missing specifications are not guessed. Sensitivity results are
          experimental recommendations to test and adjust in-game. UXIT SENSI
          does not guarantee headshots or improved performance.
        </p>
      </div>
    </main>
  );
}
