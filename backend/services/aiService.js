// Module 5: AI grocery assistant.
// Uses Claude when ANTHROPIC_API_KEY is set; otherwise (or if the call fails)
// it falls back to the rule-based engine in aiRules.js.

const Anthropic = require("@anthropic-ai/sdk");
const rules = require("./aiRules");

const MODEL = process.env.AI_MODEL || "claude-opus-5-5";
const CATEGORIES = ["Fruits", "Vegetables", "Dairy", "Bakery", "Meat", "Pantry", "Other"];
const UNITS = ["pcs", "kg", "g", "liter", "ml", "pack", "dozen"];

let client = null;
const getClient = () => {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!client) client = new Anthropic({ timeout: 60 * 1000, maxRetries: 1 });
  return client;
};

const TASKS = {
  recommendations:
    "Recommend grocery items the user is likely to need soon. Use low inventory stock, items bought repeatedly in past lists, items that pair with the current pending list, and missing staples. Do not suggest items already pending on a list or well stocked. Fill `items` (max 12).",
  quantities:
    "Suggest a sensible one-week purchase quantity for each pending list item (only the given list if listId is set), for the stated household size. Keep the item names exactly as given. Explain in `reason`. Fill `items`.",
  recipes:
    "Suggest up to 5 recipes the user can cook mostly from inventory and pending list items, preferring ones that use items expiring within 3 days. Fill `recipes` with the ingredients they already have in `uses`, the ones to buy in `missing`, 2-5 short `steps`, and a cooking `time`.",
  "generate-list":
    "Generate a complete shopping list (max 15 items) for the user's goal and household size. Skip items that are well stocked in the inventory, and include low-stock items. Fill `items` and give the list a short `listName`.",
  "waste-tips":
    "Find inventory items that are expired or expire within 7 days. For each, fill `tips` with daysLeft (negative if expired), status (expired, urgent for 0-2 days, use-soon otherwise) and one practical tip to avoid wasting it. Also suggest up to 3 `recipes` that use those items.",
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "listName", "items", "recipes", "tips"],
  properties: {
    summary: { type: "string" },
    listName: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "category", "quantity", "unit", "priority", "reason"],
        properties: {
          name: { type: "string" },
          category: { type: "string", enum: CATEGORIES },
          quantity: { type: "number" },
          unit: { type: "string", enum: UNITS },
          priority: { type: "string", enum: ["High", "Medium", "Low"] },
          reason: { type: "string" },
        },
      },
    },
    recipes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "time", "uses", "missing", "steps", "reason"],
        properties: {
          title: { type: "string" },
          time: { type: "string" },
          uses: { type: "array", items: { type: "string" } },
          missing: { type: "array", items: { type: "string" } },
          steps: { type: "array", items: { type: "string" } },
          reason: { type: "string" },
        },
      },
    },
    tips: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["item", "category", "daysLeft", "status", "tip"],
        properties: {
          item: { type: "string" },
          category: { type: "string" },
          daysLeft: { type: "integer" },
          status: { type: "string", enum: ["expired", "urgent", "use-soon"] },
          tip: { type: "string" },
        },
      },
    },
  },
};

const SYSTEM =
  "You are the smart grocery assistant inside a grocery management app. " +
  "You get the user's grocery lists, kitchen inventory (with expiry dates) and household size as JSON. " +
  "Answer only from that data and common cooking knowledge. Keep reasons short (under 15 words). " +
  "Leave the fields that the task does not use as empty arrays or an empty string.";

// Only send what the model needs, without database ids or user details
const buildContext = ({ lists, inventory, householdSize, goal, listId }) => ({
  today: new Date().toISOString().slice(0, 10),
  householdSize,
  goal: goal || "",
  listId: listId || "",
  lists: lists.map((list) => ({
    id: String(list._id),
    name: list.name,
    items: (list.items || []).map((i) => ({
      name: i.name,
      category: i.category,
      quantity: i.quantity,
      unit: i.unit,
      completed: Boolean(i.completed),
    })),
  })),
  inventory: inventory.map((i) => ({
    name: i.name,
    category: i.category,
    quantity: i.quantity,
    unit: i.unit,
    expiryDate: i.expiryDate || null,
    lowStockThreshold: i.lowStockThreshold ?? null,
  })),
});

async function askClaude(feature, input) {
  const anthropic = getClient();
  if (!anthropic) return null;

  const response = await anthropic.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Task: ${TASKS[feature]}\n\nData:\n${JSON.stringify(buildContext(input))}`,
      },
    ],
  });

  if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") {
    throw new Error(`Claude stopped early (${response.stop_reason})`);
  }
  const text = response.content.find((block) => block.type === "text")?.text;
  if (!text) throw new Error("Claude returned no text");
  return JSON.parse(text);
}

const FEATURES = Object.keys(TASKS);

async function runFeature(feature, input) {
  const fallback = rules[feature](input);

  try {
    const result = await askClaude(feature, input);
    if (result) {
      return { ...fallback, ...stripEmpty(result), source: "claude", model: MODEL };
    }
  } catch (err) {
    console.error(`AI (${feature}) fell back to rules:`, err.message);
    return { ...fallback, source: "rules", note: "The AI service was unavailable, so smart rules were used." };
  }

  return { ...fallback, source: "rules" };
}

// Keep the rule-based value for a field the model left empty
const stripEmpty = (result) =>
  Object.fromEntries(
    Object.entries(result).filter(([, value]) => (Array.isArray(value) ? value.length > 0 : Boolean(value)))
  );

module.exports = { runFeature, FEATURES };
