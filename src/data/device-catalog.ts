export type Device = {
  name: string;
  brand: string;
  platform: "Android" | "iPhone";
  source: string;
  sourceUrl: string;
};

const apple = "https://support.apple.com/en-us/108044";
const tecno = "https://www.tecno.com/phones/product-compare-list/";
const infinix = "https://www.infinixmobility.com/category/Smartphones";
const samsung = "https://www.samsung.com/africa_en/smartphones/";
const xiaomi = "https://www.mi.com/global/mobile/";
const google = "https://store.google.com/category/phones";
const oppo = "https://www.oppo.com/ng/smartphones/";
const oneplus = "https://www.oneplus.com/global/product";

function makeDevices(
  brand: string,
  platform: "Android" | "iPhone",
  models: string[],
  source: string,
  sourceUrl: string
): Device[] {
  return models.map((model) => ({
    name: `${brand} ${model}`,
    brand,
    platform,
    source,
    sourceUrl,
  }));
}

const iphones = [
  "iPhone 6", "iPhone 6 Plus", "iPhone 6s", "iPhone 6s Plus",
  "iPhone SE (1st generation)",
  "iPhone 7", "iPhone 7 Plus",
  "iPhone 8", "iPhone 8 Plus",
  "iPhone X", "iPhone XR", "iPhone XS", "iPhone XS Max",
  "iPhone 11", "iPhone 11 Pro", "iPhone 11 Pro Max",
  "iPhone SE (2nd generation)",
  "iPhone 12", "iPhone 12 mini", "iPhone 12 Pro", "iPhone 12 Pro Max",
  "iPhone 13", "iPhone 13 mini", "iPhone 13 Pro", "iPhone 13 Pro Max",
  "iPhone SE (3rd generation)",
  "iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max",
  "iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max",
  "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max",
  "iPhone 16e",
  "iPhone 17", "iPhone 17 Pro", "iPhone 17 Pro Max", "iPhone Air",
  "iPhone 17e",
  "iPhone 18", "iPhone 18 Pro", "iPhone 18 Pro Max",
];

const devices: Device[] = [
  ...iphones.map((name) => ({
    name,
    brand: "Apple",
    platform: "iPhone" as const,
    source: "Apple official model catalogue",
    sourceUrl: apple,
  })),

  ...makeDevices("TECNO", "Android", [
    "PHANTOM V Fold2 5G", "PHANTOM V Flip2 5G",
    "PHANTOM X2", "PHANTOM X2 Pro",
    "CAMON 50 Ultra 5G", "CAMON 50 Pro", "CAMON 50",
    "CAMON 40 Premier 5G", "CAMON 40 Pro 5G", "CAMON 40 Pro", "CAMON 40",
    "CAMON 30 Premier 5G", "CAMON 30 Pro 5G", "CAMON 30 5G", "CAMON 30",
    "CAMON 20 Pro", "CAMON 20",
    "POVA 8 Pro 5G", "POVA 8 5G", "POVA 7 Ultra 5G",
    "POVA 7 Pro 5G", "POVA 7 5G", "POVA 7",
    "POVA 6 Pro 5G", "POVA 6 NEO", "POVA 6",
    "SPARK 50 Pro", "SPARK 50", "SPARK 50C",
    "SPARK 40 Pro+", "SPARK 40 Pro", "SPARK 40 5G", "SPARK 40",
    "SPARK 40C", "SPARK 30 Pro", "SPARK 30", "SPARK 30C",
    "SPARK 20 Pro+", "SPARK 20 Pro", "SPARK 20",
    "POP 20", "POP 9", "POP 8", "POP 7",
  ], "TECNO official product catalogue", tecno),

  ...makeDevices("Infinix", "Android", [
    "HOT 70 Pro 5G+", "HOT 70",
    "HOT 60 Pro FREE FIRE", "HOT 60 Pro+", "HOT 60 Pro",
    "HOT 60 5G", "HOT 60i 5G", "HOT 60i",
    "HOT 50 Pro", "HOT 50", "HOT 40 Pro", "HOT 40",
    "NOTE 60 Ultra", "NOTE 60 Pro", "NOTE 60", "NOTE Edge",
    "NOTE 50 Pro", "NOTE 50S 5G", "NOTE 50",
    "NOTE 40 Pro", "NOTE 40",
    "GT 50 Pro", "GT 30 Pro", "GT 30",
    "ZERO 40 5G", "ZERO 40", "ZERO 30 5G", "ZERO FLIP",
    "SMART 20", "SMART 20 HD", "SMART 10 Plus", "SMART 10",
  ], "Infinix official smartphone catalogue", infinix),

  ...makeDevices("Samsung", "Android", [
    "Galaxy S26 Ultra", "Galaxy S26+", "Galaxy S26",
    "Galaxy S25 Ultra", "Galaxy S25+", "Galaxy S25",
    "Galaxy S25 Edge", "Galaxy S25 FE",
    "Galaxy S24 Ultra", "Galaxy S24+", "Galaxy S24",
    "Galaxy S23 Ultra", "Galaxy S23+", "Galaxy S23",
    "Galaxy S22 Ultra", "Galaxy S22+", "Galaxy S22",
    "Galaxy S21 Ultra", "Galaxy S21+", "Galaxy S21",
    "Galaxy Z Fold8", "Galaxy Z Flip8",
    "Galaxy Z Fold7", "Galaxy Z Flip7",
    "Galaxy Z Fold6", "Galaxy Z Flip6",
    "Galaxy A57 5G", "Galaxy A56 5G", "Galaxy A55 5G",
    "Galaxy A36 5G", "Galaxy A35 5G",
    "Galaxy A26 5G", "Galaxy A25 5G",
    "Galaxy A16 5G", "Galaxy A15", "Galaxy A14",
    "Galaxy A06", "Galaxy M55", "Galaxy M35",
  ], "Samsung official Galaxy catalogue", samsung),

  ...makeDevices("Xiaomi", "Android", [
    "18 Pro", "17 Ultra", "17T", "15 Ultra", "15",
    "14 Ultra", "14", "13T Pro", "13T",
  ], "Xiaomi official phone catalogue", xiaomi),

  ...makeDevices("Redmi", "Android", [
    "Note 17 Pro Max 5G", "Note 17 Pro 5G", "Note 17 5G",
    "Note 17", "Note 16 Pro", "Note 15 Pro", "Note 15",
    "Note 14 Pro+ 5G", "Note 14 Pro 5G", "Note 14 Pro",
    "Note 14 5G", "Note 14",
    "15C", "15", "13", "A7", "A5", "A3 Pro", "A3x",
  ], "Xiaomi official Redmi catalogue", xiaomi),

  ...makeDevices("Google", "Android", [
    "Pixel 11 Pro", "Pixel 11 Pro Fold", "Pixel 11",
    "Pixel 10 Pro", "Pixel 10 Pro Fold", "Pixel 10", "Pixel 10a",
    "Pixel 9 Pro XL", "Pixel 9 Pro", "Pixel 9",
    "Pixel 8 Pro", "Pixel 8", "Pixel 8a",
    "Pixel 7 Pro", "Pixel 7", "Pixel 7a",
    "Pixel 6 Pro", "Pixel 6", "Pixel 6a",
  ], "Google official Pixel catalogue", google),

  ...makeDevices("OPPO", "Android", [
    "Find X10 Pro Max", "Find X10", "Find X9 Ultra",
    "Find X9 Pro", "Find X9", "Find X8 Pro", "Find X8",
    "Find N6", "Find N5",
    "Reno16 Pro 5G", "Reno16 5G", "Reno16 F 5G",
    "Reno15 Pro Max 5G", "Reno15 Pro 5G", "Reno15 5G",
    "Reno14 Pro 5G", "Reno14 5G", "Reno14 F 5G",
    "Reno13 Pro 5G", "Reno13 5G", "Reno13 F 5G",
    "Reno12 Pro 5G", "Reno12 5G", "Reno12 F 5G",
    "A7 Pro 5G", "A6 Pro",
  ], "OPPO official smartphone catalogue", oppo),

  ...makeDevices("OnePlus", "Android", [
    "15", "13", "13R", "12", "12R", "11 5G",
    "Open", "Nord 4", "Nord 3 5G", "Nord CE4 Lite 5G",
  ], "OnePlus official product catalogue", oneplus),
];

export const DEVICE_CATALOG = devices;

export function searchDevices(query: string): Device[] {
  const normalized = query.trim().toLowerCase();

  if (!normalized) return [];

  return DEVICE_CATALOG
    .filter((device) =>
      device.name.toLowerCase().includes(normalized) ||
      device.brand.toLowerCase().includes(normalized)
    )
    .slice(0, 12);
}
