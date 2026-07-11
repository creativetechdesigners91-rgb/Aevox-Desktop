import { Router, type IRouter } from "express";
import {
  SearchRadioStationsQueryParams,
  SearchRadioStationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

interface RadioBrowserStation {
  stationuuid: string;
  name: string;
  url_resolved: string;
  favicon: string;
  tags: string;
  country: string;
}

router.get("/radio/stations", async (req, res): Promise<void> => {
  const params = SearchRadioStationsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const query = params.data.query?.trim();
  const base = "https://de1.api.radio-browser.info/json/stations";
  const url = query
    ? `${base}/byname/${encodeURIComponent(query)}?limit=24&hidebroken=true&order=clickcount&reverse=true`
    : `${base}/topclick/24?hidebroken=true`;

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "AevoxOS/1.0" },
    });
    if (!response.ok) {
      res.json(SearchRadioStationsResponse.parse([]));
      return;
    }

    const stations = (await response.json()) as RadioBrowserStation[];
    const result = stations
      .filter((s) => s.url_resolved)
      .map((s) => ({
        id: s.stationuuid,
        name: s.name,
        url: s.url_resolved,
        favicon: s.favicon ?? "",
        tags: s.tags ?? "",
        country: s.country ?? "",
      }));

    res.json(SearchRadioStationsResponse.parse(result));
  } catch (err) {
    req.log.error({ err, query }, "Radio station search failed");
    res.json(SearchRadioStationsResponse.parse([]));
  }
});

export default router;
