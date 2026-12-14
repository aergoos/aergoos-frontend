import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { provider, apiKey, customBaseUrl } = await request.json();

    if (provider === "test") {
      return NextResponse.json({
        models: ["test-model-1", "test-model-2", "test-model-3"],
      });
    }

    if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
      return NextResponse.json(
        { error: "Please enter a valid API key." },
        { status: 400 }
      );
    }

    const key = apiKey.trim();
    let models = [];

    if (provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Invalid OpenAI API key or unable to fetch models." },
          { status: res.status }
        );
      }
      const json = await res.json();
      models = (json.data || [])
        .map((m) => m.id)
        .filter((id) => /^(gpt|o1|o3|o4|chatgpt)/i.test(id))
        .sort();
    } else if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/models", {
        headers: {
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
        },
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Invalid Anthropic API key or unable to fetch models." },
          { status: res.status }
        );
      }
      const json = await res.json();
      models = (json.data || []).map((m) => m.id).sort();
    } else if (provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      if (!res.ok) {
        return NextResponse.json(
          { error: "Invalid Google Gemini API key or unable to fetch models." },
          { status: res.status }
        );
      }
      const json = await res.json();
      models = (json.models || [])
        .filter((m) =>
          (m.supportedGenerationMethods || []).includes("generateContent")
        )
        .map((m) => (m.name || "").replace(/^models\//, ""))
        .filter(Boolean)
        .sort();
    } else if (provider === "mistral") {
      const res = await fetch("https://api.mistral.ai/v1/models", {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Invalid Mistral API key or unable to fetch models." },
          { status: res.status }
        );
      }
      const json = await res.json();
      models = (json.data || []).map((m) => m.id).sort();
    } else if (provider === "custom") {
      const base = (customBaseUrl || "").trim().replace(/\/+$/, "");
      if (!base) {
        return NextResponse.json(
          { error: "Please enter a custom Base URL to check models." },
          { status: 400 }
        );
      }
      const endpoint = base.endsWith("/models") ? base : `${base}/models`;
      const res = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${key}` },
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "Could not fetch models from the custom endpoint." },
          { status: res.status }
        );
      }
      const json = await res.json();
      models = (json.data || json.models || [])
        .map((m) => (typeof m === "string" ? m : m.id || m.name))
        .filter(Boolean)
        .sort();
    } else {
      return NextResponse.json(
        { error: "Unsupported provider selected." },
        { status: 400 }
      );
    }

    if (models.length === 0) {
      return NextResponse.json(
        { error: "No compatible chat models were returned for this API key." },
        { status: 404 }
      );
    }

    return NextResponse.json({ models });
  } catch {
    return NextResponse.json(
      { error: "Failed to connect to the provider. Check your network or endpoint." },
      { status: 500 }
    );
  }
}
