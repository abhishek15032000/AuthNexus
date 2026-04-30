import express, { type Request, type Response } from "express";
import { prisma } from "./config/dbconfig.js";
import { createUserRoutes } from "./routes/userRoutes.js"
import cors from "cors";
import morgan from "morgan";
import { errorHandler } from "./middleware/error.js";
import { HttpCodes } from "./utility/statusCodes.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";
import {redis} from "./config/redis.js"
import { createSessionService } from "./services/session.service.js";
import { authenticationService } from "./services/authentication.service.js";
import cookieParser from "cookie-parser";
import { createDeviceSessionService } from "./services/deviceSession.service.js";
import { activeDevicesSession } from "./services/activeDevices.service.js";
import { checkForDevice } from "./services/checkfordevice.service.js";
import { logoutServiceSession } from "./services/logout.service.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

const connectDb = async () : Promise<void> => {
    try {
        await prisma.$connect();
        console.log("Database connected successfully");
    } catch (error) {
        throw {message: "Database connection failed", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
};

connectDb();

const sessionStoredInRedis = createSessionService(redis)
// const userStoredInRedis= userServiceSession(redis)
const authentication = authenticationService(redis)
const deviceStoredInRedis = createDeviceSessionService(redis)
const activeDevicesStoredInRedis = activeDevicesSession(redis)
const checkDeviceService = checkForDevice(redis)
const logoutService = logoutServiceSession(redis)

app.get("/", (req: Request, res: Response) => {
    res.redirect(302, "/api/v1/docs");
})
app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/v1/user",createUserRoutes({
    sessionService: sessionStoredInRedis, 
    authenticationService: authentication, 
    deviceService: deviceStoredInRedis,
    activeDeviceService: activeDevicesStoredInRedis,
    checkDeviceService: checkDeviceService,
    logoutService: logoutService,
    prisma: prisma
}));
app.use(errorHandler)

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});