import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { z } from "zod";
import { getWeatherByCity } from "./lib/weather.js";
import { convertINR } from "./lib/fx.js";
import { randomQuote } from "./lib/quotes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const USE_MOCK = (process.env.USE_MOCK || "false").toLowerCase() === "true";

app.get("/health", (_req, res) => res.json({ ok: true }));

// Weather
app.get("/api/weather", async (req, res) => {
  const schema = z.object({ city: z.string().min(2, "city is required") });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.issues[0].message });

  const { city } = parsed.data;
  try {
    if (USE_MOCK) {
      return res.json({
        provider: "mock",
        city,
        tempC: 29.4,
        description: "Partly cloudy",
        icon: null,
        windKph: 12,
        humidity: 58,
      });
    }
    const data = await getWeatherByCity(city, process.env.OPENWEATHER_API_KEY);
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: err.message || "Failed to fetch weather" });
  }
});

// Convert
app.get("/api/convert", async (req, res) => {
  const schema = z.object({ amount: z.coerce.number().min(0) });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success)
    return res.status(400).json({ error: "amount must be a non-negative number" });
  try {
    const payload = await convertINR(parsed.data.amount);
    res.json(payload);
  } catch {
    res.status(502).json({ error: "conversion failed" });
  }
});

// Quote
app.get("/api/quote", (_req, res) => {
  res.json({ quote: randomQuote() });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`InfoHub API running on :${PORT}`));
