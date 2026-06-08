import Groq from "groq-sdk";

// Strip any BOM / zero-width chars and surrounding whitespace that can sneak in
// when the key is set via a shell pipe — otherwise the "Bearer <key>" auth
// header is rejected as an illegal HTTP header value.
const apiKey =
  process.env.GROQ_API_KEY?.replace(/[﻿​\s]/g, "") || undefined;

// Lazily instantiated so the module loads fine without a key
let _client: Groq | null = null;

export function getGroqClient(): Groq | null {
  if (!apiKey) return null;
  if (!_client) _client = new Groq({ apiKey });
  return _client;
}

export const MODEL = "llama-3.3-70b-versatile";

export const isMockMode = () => !apiKey;
