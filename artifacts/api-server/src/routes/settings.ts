import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, desktopSettingsTable } from "@workspace/db";
import {
  GetSettingsResponse,
  UpdateSettingsBody,
  UpdateSettingsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const SETTINGS_ID = 1;

async function getOrCreateSettings() {
  const [existing] = await db
    .select()
    .from(desktopSettingsTable)
    .where(eq(desktopSettingsTable.id, SETTINGS_ID));

  if (existing) {
    return existing;
  }

  const [created] = await db
    .insert(desktopSettingsTable)
    .values({ id: SETTINGS_ID })
    .returning();

  return created;
}

router.get("/settings", async (_req, res): Promise<void> => {
  const settings = await getOrCreateSettings();
  res.json(GetSettingsResponse.parse(settings));
});

router.patch("/settings", async (req, res): Promise<void> => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await getOrCreateSettings();

  const [settings] = await db
    .update(desktopSettingsTable)
    .set(parsed.data)
    .where(eq(desktopSettingsTable.id, SETTINGS_ID))
    .returning();

  res.json(UpdateSettingsResponse.parse(settings));
});

export default router;
