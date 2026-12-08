// Central source of truth: flavour universes, menu, options and animation settings.
// Artwork is drawn in SVG (components/Art.tsx). See README for swapping in photographic renders.

export type IngredientType =
  | "leaf" | "powder" | "milk" | "ice" | "bean" | "caramelCube" | "cream" | "ribbon"
  | "strawberry" | "mango" | "passion" | "tropicalLeaf" | "droplet" | "blueberry"
  | "lavender" | "petal" | "chocolate" | "cocoa";

export type Flavour = {
  id: string;
  name: string;
  word: string;
  colors: [string, string, string]; // deep / mid / light
  ink: string; // readable text colour on the deep background
  ingredients: IngredientType[]; // cycled across the particle layout
  blurb: string;
  notes: string[];
  basePrice: number; // demo price for a Medium
};

export const FLAVOURS: Flavour[] = [
  {
    id: "matcha", name: "Matcha Ritual", word: "MATCHA",
    colors: ["#294D32", "#8EA85D", "#E3EBCB"], ink: "#E3EBCB",
    ingredients: ["leaf", "powder", "milk", "ice", "leaf", "ice", "powder", "droplet", "leaf", "ice"],
    blurb: "Whisked ceremonial-style matcha poured over cold milk and ice.",
    notes: ["Grassy", "Creamy", "Calm"], basePrice: 5.6,
  },
  {
    id: "caramel", name: "Caramel Cloud", word: "CARAMEL",
    colors: ["#57321D", "#BC8246", "#EED4AD"], ink: "#EED4AD",
    ingredients: ["bean", "caramelCube", "cream", "ribbon", "bean", "caramelCube", "ice", "bean", "cream", "ribbon"],
    blurb: "Espresso, burnt-sugar caramel and a soft cream cloud on top.",
    notes: ["Toasty", "Buttery", "Bold"], basePrice: 5.4,
  },
  {
    id: "strawberry", name: "Strawberry Crush", word: "STRAWBERRY",
    colors: ["#B72C50", "#F19CB3", "#FFE3E9"], ink: "#FFE3E9",
    ingredients: ["strawberry", "leaf", "cream", "droplet", "strawberry", "ice", "strawberry", "cream", "leaf", "droplet"],
    blurb: "Crushed strawberries folded into chilled milk with a pink cream swirl.",
    notes: ["Jammy", "Bright", "Silky"], basePrice: 5.2,
  },
  {
    id: "mango", name: "Tropical Escape", word: "MANGO",
    colors: ["#E98B13", "#FFC443", "#FFF0AF"], ink: "#FFF0AF",
    ingredients: ["mango", "passion", "tropicalLeaf", "droplet", "mango", "ice", "passion", "mango", "tropicalLeaf", "droplet"],
    blurb: "Ripe mango and passion fruit shaken with golden juice over ice.",
    notes: ["Juicy", "Tangy", "Sunny"], basePrice: 5.0,
  },
  {
    id: "berry", name: "Berry Dream", word: "BERRY",
    colors: ["#514079", "#A28ACB", "#E5D9FA"], ink: "#E5D9FA",
    ingredients: ["blueberry", "lavender", "petal", "droplet", "blueberry", "ice", "petal", "blueberry", "lavender", "droplet"],
    blurb: "Blueberry and a whisper of lavender layered with violet cream.",
    notes: ["Floral", "Deep", "Dreamy"], basePrice: 5.4,
  },
  {
    id: "mocha", name: "Midnight Mocha", word: "MOCHA",
    colors: ["#251710", "#62402D", "#B08B70"], ink: "#E9D6C6",
    ingredients: ["chocolate", "cocoa", "bean", "ribbon", "chocolate", "ice", "bean", "chocolate", "cocoa", "ribbon"],
    blurb: "Dark chocolate melted into espresso, finished with cocoa dust.",
    notes: ["Rich", "Velvety", "Late-night"], basePrice: 5.8,
  },
];

// Shared particle layout (percent of hero). depth: 1 = background, 2 = middle, 3 = foreground.
// `desktopOnly` items are dropped on small screens to keep motion light.
export const PARTICLE_LAYOUT = [
  { x: 12, y: 22, s: 0.9, r: -18, depth: 1 },
  { x: 84, y: 16, s: 0.8, r: 24, depth: 1, desktopOnly: true },
  { x: 70, y: 66, s: 0.7, r: 40, depth: 1, desktopOnly: true },
  { x: 30, y: 52, s: 1.1, r: 12, depth: 2 },
  { x: 66, y: 34, s: 1.0, r: -30, depth: 2 },
  { x: 36, y: 14, s: 0.65, r: 60, depth: 2, desktopOnly: true },
  { x: 64, y: 74, s: 0.9, r: -8, depth: 2, desktopOnly: true },
  { x: 8, y: 40, s: 1.3, r: 22, depth: 3 },
  { x: 80, y: 52, s: 1.35, r: -26, depth: 3 },
  { x: 58, y: 10, s: 1.1, r: 70, depth: 3, desktopOnly: true },
] as const;

export const ANIM = {
  transition: 1.15, // seconds for a full flavour change
  dragThreshold: 70, // px of horizontal drag before we commit
  parallax: { 1: 8, 2: 18, 3: 34 } as Record<number, number>,
};

// ---------- Menu & customization (demo data, demo prices) ----------
export type Category = "Coffee" | "Matcha" | "Frappés" | "Fruit refreshers";
export type MenuItem = {
  id: string; name: string; category: Category; flavourId: string;
  desc: string; price: number; milk: boolean; coffee: boolean;
};

export const MENU: MenuItem[] = [
  { id: "caramel-cloud", name: "Caramel Cloud Latte", category: "Coffee", flavourId: "caramel", desc: "Espresso, caramel, cream cloud", price: 5.4, milk: true, coffee: true },
  { id: "midnight-mocha", name: "Midnight Mocha", category: "Coffee", flavourId: "mocha", desc: "Espresso, dark chocolate, cocoa", price: 5.8, milk: true, coffee: true },
  { id: "cold-brew-caramel", name: "Salted Caramel Cold Brew", category: "Coffee", flavourId: "caramel", desc: "Slow-steeped coffee, caramel cream", price: 4.9, milk: false, coffee: true },
  { id: "matcha-ritual", name: "Matcha Ritual", category: "Matcha", flavourId: "matcha", desc: "Whisked matcha, cold milk", price: 5.6, milk: true, coffee: false },
  { id: "strawberry-matcha", name: "Strawberry Matcha", category: "Matcha", flavourId: "strawberry", desc: "Strawberry purée under matcha", price: 6.1, milk: true, coffee: false },
  { id: "berry-matcha", name: "Lavender Berry Matcha", category: "Matcha", flavourId: "berry", desc: "Matcha, blueberry, lavender", price: 6.2, milk: true, coffee: false },
  { id: "mocha-frappe", name: "Mocha Frappé", category: "Frappés", flavourId: "mocha", desc: "Blended chocolate & coffee", price: 6.0, milk: true, coffee: true },
  { id: "caramel-frappe", name: "Caramel Crunch Frappé", category: "Frappés", flavourId: "caramel", desc: "Blended caramel, cream", price: 5.9, milk: true, coffee: true },
  { id: "strawberry-frappe", name: "Strawberry Crush Frappé", category: "Frappés", flavourId: "strawberry", desc: "Blended strawberries & cream", price: 5.7, milk: true, coffee: false },
  { id: "tropical-escape", name: "Tropical Escape", category: "Fruit refreshers", flavourId: "mango", desc: "Mango, passion fruit, juice", price: 5.0, milk: false, coffee: false },
  { id: "berry-dream", name: "Berry Dream Refresher", category: "Fruit refreshers", flavourId: "berry", desc: "Blueberry, lavender, sparkle", price: 5.1, milk: false, coffee: false },
  { id: "strawberry-cooler", name: "Strawberry Cooler", category: "Fruit refreshers", flavourId: "strawberry", desc: "Strawberry, lime, ice", price: 4.8, milk: false, coffee: false },
];

export const CATEGORIES: Category[] = ["Coffee", "Matcha", "Frappés", "Fruit refreshers"];

// Signature item shown in the hero for each flavour.
export const SIGNATURE: Record<string, string> = {
  matcha: "matcha-ritual", caramel: "caramel-cloud", strawberry: "strawberry-frappe",
  mango: "tropical-escape", berry: "berry-dream", mocha: "midnight-mocha",
};

export const SIZES = [
  { id: "S", label: "Small", ml: 350, delta: -0.6 },
  { id: "M", label: "Medium", ml: 470, delta: 0 },
  { id: "L", label: "Large", ml: 590, delta: 0.8 },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];

export const MILKS = [
  { id: "whole", label: "Whole", delta: 0 },
  { id: "skim", label: "Skim", delta: 0 },
  { id: "oat", label: "Oat", delta: 0.6 },
  { id: "almond", label: "Almond", delta: 0.6 },
  { id: "coconut", label: "Coconut", delta: 0.6 },
];
export const ICE = ["No ice", "Light", "Regular", "Extra"];
export const SWEETNESS = ["0%", "25%", "50%", "75%", "100%"];
export const TOPPINGS = [
  { id: "foam", label: "Cold foam", delta: 0.9 },
  { id: "shot", label: "Extra shot", delta: 1.0, coffeeOnly: true },
  { id: "whip", label: "Whipped cream", delta: 0.5 },
  { id: "drizzle", label: "Caramel drizzle", delta: 0.4 },
  { id: "boba", label: "Tapioca pearls", delta: 0.8 },
  { id: "fruit", label: "Fruit bits", delta: 0.7, fruitOnly: true },
];

export const money = (n: number) => `$${n.toFixed(2)}`;
export const flavourById = (id: string) => FLAVOURS.find((f) => f.id === id)!;
export const itemById = (id: string) => MENU.find((m) => m.id === id)!;
