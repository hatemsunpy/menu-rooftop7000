import { writeFile } from "node:fs/promises";

const sources = [
  ["breakfast", "Breakfast", "https://rooftop7000.com/breakfast/"],
  ["main", "Main Menu", "https://rooftop7000.com/restaurant-menu/"],
  ["sushi", "Sushi", "https://rooftop7000.com/sushi-menu/"],
];

const decode = (value = "") =>
  value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(?:0*39|x0*27);/gi, "'")
    .replace(/&#0*38;/gi, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const categoryAliases = {
  "PASTA": "Pasta & Risotto",
  "PASTA & RISOTTO": "Pasta & Risotto",
  "MAIN COURSES": "Main Courses",
  "SOUPS": "Soups",
  "SALADS": "Salads",
  "APPETIZERS": "Appetizers",
  "PIZZA": "Pizza",
  "DESSERTS": "Desserts",
  "DRINKS": "Drinks",
  "HEALTHY": "Healthy",
  "HEALTHY & WEALTHY": "Healthy",
  "COCKTAILS": "Drinks",
  "HOOKAH & SHISHA": "Hookah & Shisha",
  "SUSHI": "Sushi",
  "NIGIRI": "Nigiri",
  "SASHIMI": "Sashimi",
  "MAKI": "Maki",
  "URAMAKI": "Uramaki",
  "TEMPURA ROLLS": "Tempura Rolls",
  "SUSHI PLATTERS": "Sushi Platters",
  "FRIED ROLLS": "Fried Rolls",
  "GUNKAN": "Gunkan",
  "HOSO MAKI": "Hoso Maki",
  "OSHI": "Oshi",
  "RICE AND NOODLES": "Rice & Noodles",
  "SPECIAL AKEMI ROLLS": "Special Akemi Rolls",
  "TEMAKI": "Temaki",
  "BREAKFAST": "Breakfast",
};

const menus = [];

for (const [id, label, url] of sources) {
  const html = await (await fetch(url)).text();
  const items = [];
  const headingMatches = [
    ...html.matchAll(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi),
    ...html.matchAll(/\bid=["']([^"']+)["']/gi),
  ];
  const headings = headingMatches
    .map((match) => ({ index: match.index, category: categoryAliases[decode(match[1]).toUpperCase()] }))
    .filter((heading) => heading.category);
  headings.sort((a, b) => a.index - b.index);
  const itemPattern = /<h6\s+class=["']eltdf-pricing-title["'][^>]*>([\s\S]*?)<\/h6>[\s\S]*?<span\s+class=["']eltdf-pricing-price["'][^>]*>([\s\S]*?)<\/span>\s*<\/div>\s*(?:<p\s+class=["']eltdf-pricing-desc["'][^>]*>([\s\S]*?)<\/p>)?/gi;

  for (const match of html.matchAll(itemPattern)) {
    const nearestHeading = headings.filter((heading) => heading.index < match.index).at(-1);
    const category = nearestHeading?.category || label;
    const name = decode(match[1]);
    const price = decode(match[2]);
    const description = decode(match[3]);
    if (name && price) items.push({ category, name, price, description });
  }

  if (id === "breakfast" && items.length === 0) {
    items.push({
      category: "Breakfast",
      name: "Breakfast Open Buffet",
      price: "600 LE / person",
      description:
        "Foul, falafel, fries, mashed potatoes, eggplant, eggs, omelette, luncheon, sausages, beef or chicken piccata or shawarma; salads, cheeses, fruits, fruit salad, honey, butter, jam, yogurt, orange juice, and assorted bakery items.",
    });
  }

  menus.push({ id, label, url, items });
}

await writeFile(
  new URL("../app/menu-data.ts", import.meta.url),
  `export const menus = ${JSON.stringify(menus, null, 2)} as const;\n`,
);

console.log(menus.map((menu) => `${menu.label}: ${menu.items.length}`).join("\n"));
