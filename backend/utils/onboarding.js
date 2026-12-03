// Pure helpers for the new-member welcome flow (no database access).
export const ONBOARDING_INTENTS = ["learn", "help", "jobs"];
export const MAX_ONBOARDING_TOPICS = 20;

const LANGUAGE_TOPIC_ALIASES = {
  "c++": "cpp",
  "c#": "csharp",
  "f#": "fsharp",
  "objective-c": "objective-c",
  "jupyter notebook": "python",
  "node": "node-js",
  "nodejs": "node-js",
  "node.js": "node-js",
  "vue": "vue-js",
  "shell": "bash",
};

export const slugify = (value) => String(value || "")
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

export const normalizeIntents = (value) => {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) throw new TypeError("intents must be a list");
  const intents = [...new Set(value.map((item) => String(item).trim().toLowerCase()))];
  const invalid = intents.filter((item) => !ONBOARDING_INTENTS.includes(item));
  if (invalid.length) throw new TypeError(`Unknown intent: ${invalid[0]}`);
  return intents;
};

export const normalizeTopicList = (value) => {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) throw new TypeError("topics must be a list");
  const slugs = [...new Set(value.map(slugify).filter(Boolean))];
  if (slugs.length > MAX_ONBOARDING_TOPICS) throw new TypeError(`Pick at most ${MAX_ONBOARDING_TOPICS} topics`);
  return slugs;
};

// Map GitHub languages and synced skills to topics that already exist,
// most-used first, so suggestions never invent empty topics.
export const suggestTopicSlugs = (signals = [], existingSlugs = [], limit = 6) => {
  const existing = new Set(existingSlugs);
  const suggestions = [];
  for (const signal of signals) {
    const raw = String(signal || "").trim().toLowerCase();
    const slug = LANGUAGE_TOPIC_ALIASES[raw] || slugify(raw);
    if (slug && existing.has(slug) && !suggestions.includes(slug)) suggestions.push(slug);
    if (suggestions.length >= limit) break;
  }
  return suggestions;
};

export const onboardingStatus = (onboarding = {}) => {
  if (onboarding?.completedAt) return "completed";
  if (onboarding?.skippedAt) return "skipped";
  return "pending";
};
