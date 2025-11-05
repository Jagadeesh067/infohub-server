import fetch from "node-fetch";

export async function getWeatherByCity(city, apiKey) {
  if (apiKey) {
    const u = new URL("https://api.openweathermap.org/data/2.5/weather");
    u.searchParams.set("q", city);
    u.searchParams.set("appid", apiKey);
    u.searchParams.set("units", "metric");

    const r = await fetch(u.toString());
    if (!r.ok) throw new Error(`OpenWeather error: ${r.status}`);
    const d = await r.json();
    return {
      provider: "openweather",
      city: `${d.name}, ${d.sys?.country ?? ""}`.trim(),
      tempC: d.main?.temp,
      description: d.weather?.[0]?.description,
      icon: d.weather?.[0]?.icon,
      windKph: Math.round((d.wind?.speed ?? 0) * 3.6),
      humidity: d.main?.humidity,
    };
  }

  const geo = new URL("https://geocoding-api.open-meteo.com/v1/search");
  geo.searchParams.set("name", city);
  geo.searchParams.set("count", 1);
  const g = await fetch(geo.toString());
  const gj = await g.json();
  const loc = gj.results?.[0];
  if (!loc) throw new Error("City not found");

  const weather = new URL("https://api.open-meteo.com/v1/forecast");
  weather.searchParams.set("latitude", loc.latitude);
  weather.searchParams.set("longitude", loc.longitude);
  weather.searchParams.set("current_weather", true);

  const w = await fetch(weather.toString());
  const wj = await w.json();
  const cw = wj.current_weather;

  const codeDesc = {
    0: "Clear",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    61: "Rain",
    71: "Snow",
    95: "Thunderstorm",
  };

  return {
    provider: "open-meteo",
    city: `${loc.name}, ${loc.country_code}`,
    tempC: cw?.temperature,
    description: codeDesc[cw?.weathercode] ?? "Weather",
    icon: null,
    windKph: cw ? Math.round(cw.windspeed) : null,
    humidity: null,
  };
}
