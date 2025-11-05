import fetch from "node-fetch";

const FALLBACK = { USD: 0.012, EUR: 0.011 };

export async function convertINR(amount) {
  const out = { base: "INR", amount, rates: {} };
  const url = "https://api.frankfurter.app/latest?from=INR&to=USD,EUR";
  try {
    const r = await fetch(url);
    const d = await r.json();
    out.rates = d.rates;
  } catch {
    out.rates = FALLBACK;
  }
  out.converted = {
    USD: +(amount * out.rates.USD).toFixed(2),
    EUR: +(amount * out.rates.EUR).toFixed(2),
  };
  return out;
}
