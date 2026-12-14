import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";
import applicationsRouter from "./routes/applications.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/applications", applicationsRouter);

app.get("/api/health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({status: "ok", time: result.rows[0].now});
    } catch (err) {
        res.status(500).json({status: "error", message: err.message});
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

