import type { NextApiRequest, NextApiResponse } from "next";
import { supabase } from "@/lib/supabase";
import fs from "fs";
import path from "path";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  // In dev, preview system alerts straight from the local JSON file instead of the live DB —
  // editing ta_alerts.json and refreshing shows the result immediately, with no reseed and no
  // risk of touching what's actually live on the real site.
  const localSystemAlerts =
    process.env.NODE_ENV === "development"
      ? JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/resources/ta_alerts.json"), "utf8")).filter(
          (a: Record<string, unknown>) => a.text,
        )
      : null;

  const [systemAlerts, stationAlerts] = await Promise.all([
    localSystemAlerts
      ? Promise.resolve({ data: localSystemAlerts, error: null })
      : supabase.from("alerts").select("*").eq("active", true),
    supabase.from("station_alerts").select("*").eq("active", true),
  ]);

  if (systemAlerts.error || stationAlerts.error) {
    console.error(systemAlerts.error ?? stationAlerts.error);
    return res.status(500).json({ error: "Failed to fetch alerts" });
  }

  // station_alerts returned as GeoJSON FeatureCollection to match station_alerts.json shape
  const stationAlertsGeoJSON = {
    type: "FeatureCollection",
    features: stationAlerts.data.map((row) => ({
      type: "Feature",
      properties: {
        complex_id: row.complex_ids,
        stop_name: row.stop_names,
        alert: row.alert,
      },
    })),
  };

  return res.status(200).json({
    system: systemAlerts.data,
    station: stationAlertsGeoJSON,
  });
}
