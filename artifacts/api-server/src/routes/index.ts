import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import companiesRouter from "./companies";
import usersRouter from "./users";
import candidatesRouter from "./candidates";
import checksRouter from "./checks";
import checkTypesRouter from "./checkTypes";
import walletRouter from "./wallet";
import transactionsRouter from "./transactions";
import invoicesRouter from "./invoices";
import reportsRouter from "./reports";
import notificationsRouter from "./notifications";
import activityLogsRouter from "./activityLogs";
import supportRouter from "./support";
import pricingRouter from "./pricing";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(companiesRouter);
router.use(usersRouter);
router.use(candidatesRouter);
router.use(checksRouter);
router.use(checkTypesRouter);
router.use(walletRouter);
router.use(transactionsRouter);
router.use(invoicesRouter);
router.use(reportsRouter);
router.use(notificationsRouter);
router.use(activityLogsRouter);
router.use(supportRouter);
router.use(pricingRouter);

export default router;
