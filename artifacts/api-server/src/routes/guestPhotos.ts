import { Router, type IRouter } from "express";
import { db, guestPhotoTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/guest-photos", async (req, res) => {
  try {
    const { uploaderName, objectPath } = req.body;
    if (!objectPath) {
      res.status(400).json({ error: "objectPath is required" });
      return;
    }
    const [photo] = await db
      .insert(guestPhotoTable)
      .values({ uploaderName: uploaderName ?? null, objectPath })
      .returning();
    res.status(201).json(photo);
  } catch (err) {
    req.log.error({ err }, "Failed to save guest photo");
    res.status(500).json({ error: "Failed to save guest photo" });
  }
});

router.get("/guest-photos", async (req, res) => {
  try {
    const photos = await db
      .select()
      .from(guestPhotoTable)
      .orderBy(guestPhotoTable.createdAt);
    res.json(photos);
  } catch (err) {
    req.log.error({ err }, "Failed to list guest photos");
    res.status(500).json({ error: "Failed to list guest photos" });
  }
});

export default router;
