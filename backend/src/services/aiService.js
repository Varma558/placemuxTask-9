import axios from "axios";
import { env } from "../config/env.js";

const client = axios.create({ baseURL: env.aiServiceUrl, timeout: 5000 });

export const requestNextItem = async (payload) => {
  try {
    const { data } = await client.post("/adaptive/next-item", payload);
    return data;
  } catch {
    return { difficulty: payload.currentDifficulty || "MEDIUM" };
  }
};

export const requestRecommendations = async (skills) => {
  try {
    const { data } = await client.post("/recommendation/rank", { skills });
    return data.recommendations || [];
  } catch {
    return [];
  }
};

export const analyzeProctoringFrame = async (payload) => {
  try {
    const { data } = await client.post("/proctoring/analyze", payload);
    return data;
  } catch {
    return { eventType: "AI_SERVICE_UNAVAILABLE", confidenceScore: 0.5 };
  }
};
