// Madam Moiselle perfume — DIY "inspired by" recipe generator.
//
// Builds one short recipe from the public scent profile and writes it to
// /output/entry.txt. The recipe must stay within 280 characters, so the
// three scent layers share one drop count unit, stated once at the end.

import { mkdirSync, writeFileSync } from "node:fs";

type Layer = {
  label: string;
  notes: string[];
  drops: number;
};

// The public Madam Moiselle profile, layer by layer, with the drop count
// each layer contributes to a 30 ml alcohol base.
const layers: Layer[] = [
  {
    label: "top",
    notes: ["orange", "mandarin", "bergamot", "orange blossom"],
    drops: 12,
  },
  {
    label: "heart",
    notes: ["Turkish rose", "jasmine", "ylang-ylang", "mimosa"],
    drops: 10,
  },
  {
    label: "base",
    notes: ["patchouli", "white musk", "vanilla", "vetiver", "tonka", "opoponax"],
    drops: 8,
  },
];

const CARRIER = "30ml alcohol";
const INTRO = "Madam Moiselle, inspired by: ";
const FINISH = ". Shake, rest 4 wks dark, strain. Patch-test; avoid eyes, flame.";
const MAX_CHARS = 280;

// Every note the public profile names must appear in the recipe, or the
// blend is not faithful to Madam Moiselle. Fail loudly instead of shipping
// a recipe that silently drops a note.
const allNotes = layers.flatMap((layer) => layer.notes);

function renderLayer(layer: Layer, last: boolean): string {
  const unit = last ? " drops" : "";
  return `${layer.label} ${layer.notes.join(", ")} ${layer.drops}${unit}`;
}

function buildRecipe(): string {
  const body = layers
    .map((layer, index) => renderLayer(layer, index === layers.length - 1))
    .join("; ");
  return `${INTRO}${CARRIER}; ${body}${FINISH}`;
}

function main(): void {
  const recipe = buildRecipe();

  for (const note of allNotes) {
    if (!recipe.toLowerCase().includes(note.toLowerCase())) {
      throw new Error(`missing scent note in recipe: ${note}`);
    }
  }
  if (recipe.length === 0 || recipe.length > MAX_CHARS) {
    throw new Error(`recipe is ${recipe.length} chars, must be 1-${MAX_CHARS}`);
  }
  // The safety note and the maceration step are what make the recipe safe
  // and followable at home; a recipe that lost either in an edit is not
  // shippable even if it still fits the length cap.
  if (!recipe.includes("Patch-test") || !recipe.includes("rest 4 wks")) {
    throw new Error("recipe lost its safety note or maceration step");
  }
  if (!recipe.endsWith(".")) {
    throw new Error("recipe must end with a full stop");
  }

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", recipe, "utf8");
  console.log(`wrote /output/entry.txt (${recipe.length} chars)`);
}

main();
