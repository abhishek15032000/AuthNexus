import express, { type Request, type Response } from "express";
import { prisma } from "./config/dbconfig.js";
import userRoutes from "./routes/userRoutes.js"
import cors from "cors";
import morgan from "morgan";
import { errorHandler } from "./middleware/error.js";
import { HttpCodes } from "./utility/statusCodes.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const connectDb = async () : Promise<void> => {
    try {
        await prisma.$connect();
        console.log("Database connected successfully");
    } catch (error) {
        throw {message: "Database connection failed", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
};

connectDb();

app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/", (req: Request, res: Response) => {
    res.send("Hello World!");
});
app.use("/api/v1/user",userRoutes);
app.use(errorHandler)

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});