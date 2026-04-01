import { Router, type IRouter } from "express";
import healthRouter from "./health";
import rsvpRouter from "./rsvp";
import storageRouter from "./storage";
import guestPhotosRouter from "./guestPhotos";

const router: IRouter = Router();

router.use(healthRouter);
router.use(rsvpRouter);
router.use(storageRouter);
router.use(guestPhotosRouter);

export default router;
