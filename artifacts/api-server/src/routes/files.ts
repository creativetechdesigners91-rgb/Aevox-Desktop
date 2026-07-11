import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, fileNodesTable } from "@workspace/db";
import {
  CreateFileBody,
  CreateFileResponse,
  DeleteFileParams,
  ListFilesResponse,
  UpdateFileBody,
  UpdateFileParams,
  UpdateFileResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/files", async (_req, res): Promise<void> => {
  const nodes = await db
    .select()
    .from(fileNodesTable)
    .orderBy(fileNodesTable.createdAt);
  res.json(ListFilesResponse.parse(nodes));
});

router.post("/files", async (req, res): Promise<void> => {
  const parsed = CreateFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [node] = await db
    .insert(fileNodesTable)
    .values({
      name: parsed.data.name,
      type: parsed.data.type,
      parentId: parsed.data.parentId ?? null,
      content: parsed.data.content ?? (parsed.data.type === "file" ? "" : null),
    })
    .returning();

  res.status(201).json(CreateFileResponse.parse(node));
});

router.patch("/files/:id", async (req, res): Promise<void> => {
  const params = UpdateFileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [node] = await db
    .update(fileNodesTable)
    .set(parsed.data)
    .where(eq(fileNodesTable.id, params.data.id))
    .returning();

  if (!node) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  res.json(UpdateFileResponse.parse(node));
});

router.delete("/files/:id", async (req, res): Promise<void> => {
  const params = DeleteFileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  // Recursively delete descendants (simple in-memory BFS since the tree is small).
  const all = await db.select().from(fileNodesTable);
  const toDelete = new Set<number>([params.data.id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of all) {
      if (
        node.parentId != null &&
        toDelete.has(node.parentId) &&
        !toDelete.has(node.id)
      ) {
        toDelete.add(node.id);
        changed = true;
      }
    }
  }

  const [deleted] = await db
    .delete(fileNodesTable)
    .where(eq(fileNodesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  for (const id of toDelete) {
    if (id !== params.data.id) {
      await db.delete(fileNodesTable).where(eq(fileNodesTable.id, id));
    }
  }

  res.sendStatus(204);
});

export default router;
