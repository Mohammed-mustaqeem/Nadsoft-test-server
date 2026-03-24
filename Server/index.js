import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import studentRoutes from "./Routes/studentRoute.js";
import { pool } from "./Config/db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

pool
  .connect()
  .then((client) => {
    console.log("✅ PostgreSQL connected");
    client.release();
  })
  .catch((err) => {
    console.error("❌ Connection error", err);
  });

app.use("/api/students", studentRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
