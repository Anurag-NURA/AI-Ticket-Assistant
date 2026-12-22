import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { serve } from "inngest/express";

import { connectDB } from "./configs/db.configs.js";
import userRoutes from "./routers/user.routes.js";
import ticketRoutes from "./routers/ticket.routes.js";
import { inngest } from "./inngest/client.js";
import { onUserSignup } from "./inngest/functions/on-signup.js";
import { onTicketCreated } from "./inngest/functions/on-ticket-created.js";

dotenv.config();

const app = express();

let dbReady;
const ensureDB = async () => {
  if (!dbReady) {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not set");
    }
    dbReady = connectDB(process.env.MONGO_URI).catch((error) => {
      dbReady = undefined;
      throw error;
    });
  }
  return dbReady;
};

app.use(async (req, res, next) => {
  try {
    await ensureDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
});

app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", userRoutes);
app.use("/api/tickets", ticketRoutes);

app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [onUserSignup, onTicketCreated],
  }),
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    heading: "Welcome to the Ticketing System API",
    message: "Explore the various endpoints to manage tickets and users.",
  });
});

app.use("/api", (req, res) => {
  res.json({
    success: true,
    heading: "Welcome to the Ticketing System API",
    message: "Explore the various endpoints to manage tickets and users.",
  });
});

if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  ensureDB()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
      });
    })
    .catch((error) => {
      console.error("Failed to start server:", error.message);
      process.exit(1);
    });
}

export default app;
