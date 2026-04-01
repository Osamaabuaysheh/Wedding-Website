import { Router, type IRouter } from "express";
import healthRouter from "./health";
import rsvpRouter from "./rsvp";
import storageRouter from "./storage";
import guestPhotosRouter from "./guestPhotos";
import googleDriveRouter from "./googleDrive";

const router: IRouter = Router();

router.use(healthRouter);
router.use(rsvpRouter);
router.use(storageRouter);
router.use(guestPhotosRouter);
router.use(googleDriveRouter);

export default router;
