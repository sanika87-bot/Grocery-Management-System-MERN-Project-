// Module 5 AI assistant API (/api/ai)

import { apiRequest } from "./apiClient";

export const AI_FEATURES = [
  "recommendations",
  "quantities",
  "recipes",
  "generate-list",
  "waste-tips",
];

export const runAIFeature = (feature, { inventory, householdSize, goal, listId }) =>
  apiRequest(`/ai/${feature}`, {
    method: "POST",
    body: { inventory, householdSize, goal, listId },
  });
