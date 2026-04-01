import { Router, type IRouter } from "express";
import { db, rsvpTable } from "@workspace/db";
import { SubmitRsvpBody, ListRsvpsResponse, GetRsvpStatsResponse } from "@workspace/api-zod";
import { eq, count, sql } from "drizzle-orm";

const router: IRouter = Router();

router.post("/rsvp", async (req, res) => {
  try {
    const body = SubmitRsvpBody.parse(req.body);
    const [rsvp] = await db
      .insert(rsvpTable)
      .values({
        name: body.name,
        email: body.email,
        attending: body.attending,
        plusOne: body.plusOne ?? false,
        plusOneName: body.plusOneName ?? null,
        dietaryRestrictions: body.dietaryRestrictions ?? null,
        message: body.message ?? null,
      })
      .returning();
    res.status(201).json(rsvp);
  } catch (err) {
    req.log.error({ err }, "Failed to submit RSVP");
    res.status(400).json({ error: "Invalid RSVP data" });
  }
});

router.get("/rsvp", async (req, res) => {
  try {
    const rsvps = await db.select().from(rsvpTable).orderBy(rsvpTable.createdAt);
    const parsed = ListRsvpsResponse.parse(rsvps);
    res.json(parsed);
  } catch (err) {
    req.log.error({ err }, "Failed to list RSVPs");
    res.status(500).json({ error: "Failed to retrieve RSVPs" });
  }
});

router.get("/rsvp/stats", async (req, res) => {
  try {
    const rsvps = await db.select().from(rsvpTable);
    const total = rsvps.length;
    const attending = rsvps.filter((r) => r.attending).length;
    const notAttending = rsvps.filter((r) => !r.attending).length;
    const totalGuests = rsvps
      .filter((r) => r.attending)
      .reduce((sum, r) => sum + 1 + (r.plusOne ? 1 : 0), 0);

    const stats = GetRsvpStatsResponse.parse({ total, attending, notAttending, totalGuests });
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Failed to get RSVP stats");
    res.status(500).json({ error: "Failed to retrieve RSVP stats" });
  }
});

export default router;
