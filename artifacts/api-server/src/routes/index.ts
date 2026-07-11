import { Router, type IRouter } from "express";
import healthRouter from "./health";
import filesRouter from "./files";
import notesRouter from "./notes";
import eventsRouter from "./events";
import settingsRouter from "./settings";
import youtubeRouter from "./youtube";
import weatherRouter from "./weather";
import radioRouter from "./radio";

const router: IRouter = Router();

router.use(healthRouter);
router.use(filesRouter);
router.use(notesRouter);
router.use(eventsRouter);
router.use(settingsRouter);
router.use(youtubeRouter);
router.use(weatherRouter);
router.use(radioRouter);

export default router;
