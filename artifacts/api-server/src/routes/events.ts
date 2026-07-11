import { Router, type IRouter } from "express";
import { asc, eq } from "drizzle-orm";
import { calendarEventsTable, db } from "@workspace/db";
import {
  CreateEventBody,
  CreateEventResponse,
  DeleteEventParams,
  ListEventsResponse,
  UpdateEventBody,
  UpdateEventParams,
  UpdateEventResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function toDateOnlyString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

router.get("/events", async (_req, res): Promise<void> => {
  const events = await db
    .select()
    .from(calendarEventsTable)
    .orderBy(asc(calendarEventsTable.date));
  res.json(ListEventsResponse.parse(events));
});

router.post("/events", async (req, res): Promise<void> => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db
    .insert(calendarEventsTable)
    .values({ ...parsed.data, date: toDateOnlyString(parsed.data.date) })
    .returning();

  res.status(201).json(CreateEventResponse.parse(event));
});

router.patch("/events/:id", async (req, res): Promise<void> => {
  const params = UpdateEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db
    .update(calendarEventsTable)
    .set({
      ...parsed.data,
      date: parsed.data.date ? toDateOnlyString(parsed.data.date) : undefined,
    })
    .where(eq(calendarEventsTable.id, params.data.id))
    .returning();

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.json(UpdateEventResponse.parse(event));
});

router.delete("/events/:id", async (req, res): Promise<void> => {
  const params = DeleteEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [event] = await db
    .delete(calendarEventsTable)
    .where(eq(calendarEventsTable.id, params.data.id))
    .returning();

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
