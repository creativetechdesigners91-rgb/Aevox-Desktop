import { Router, type IRouter } from "express";
import { GetYoutubeOembedQueryParams, GetYoutubeOembedResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function extractVideoId(input: string): string | null {
  const trimmed = input.trim();
  // Bare video ID (11 chars, YouTube's alphabet)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace("/", "") || null;
    }
    if (url.hostname.includes("youtube.com")) {
      if (url.pathname === "/watch") {
        return url.searchParams.get("v");
      }
      if (url.pathname.startsWith("/embed/")) {
        return url.pathname.split("/embed/")[1] ?? null;
      }
      if (url.pathname.startsWith("/shorts/")) {
        return url.pathname.split("/shorts/")[1] ?? null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

router.get("/youtube/oembed", async (req, res): Promise<void> => {
  const params = GetYoutubeOembedQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const videoId = extractVideoId(params.data.url);
  if (!videoId) {
    res.status(400).json({ error: "Could not parse a YouTube video ID from that input" });
    return;
  }

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;

  try {
    const response = await fetch(oembedUrl);
    if (!response.ok) {
      req.log.warn({ status: response.status, videoId }, "YouTube oEmbed lookup failed");
      res.status(404).json({ error: "Video not found" });
      return;
    }
    const data = (await response.json()) as {
      title: string;
      author_name: string;
      thumbnail_url: string;
    };

    const result = GetYoutubeOembedResponse.parse({
      videoId,
      title: data.title,
      authorName: data.author_name,
      thumbnailUrl: data.thumbnail_url,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err, videoId }, "YouTube oEmbed request errored");
    res.status(404).json({ error: "Video not found" });
  }
});

export default router;
