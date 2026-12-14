import express from "express";
import {pool} from "../db.js";

const router = express.Router();
const TEMP_USER_ID = 1; // Temporary user ID for demonstration purposes

router.get("/", async (req, res) => {
    try {
        const { status, search } = req.query;
        let query = "SELECT * FROM applications WHERE user_id = $1";
        const params = [TEMP_USER_ID];

        if (status) {
            params.push(status);
            query += ` AND status = $${params.length}`;
        }
        if (search) {
            params.push(`%${search}%`);
            query += ' AND company ILIKE $${params.length}';
        }

        query += " ORDER BY created_at DESC";

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

//CREATE
router.post("/", async (req, res) => {
    try {
        console.log("BODY:", req.body, req.headers["content-type"]);
        const { company, role, status, notes, deadline } = req.body;

        if (!company || !role) {
            return res.status(400).json({ error: "Company and role are required" });
        }

        const result = await pool.query(
            `INSERT INTO applications (user_id, company, role, status, notes, deadline)
       VALUES ($1, $2, $3, COALESCE($4, 'Applied'), $5, $6)
       RETURNING *`,
      [TEMP_USER_ID, company, role, status, notes, deadline]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

//UPADTE
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { company, role, status, notes, deadline } = req.body;

        const result = await pool.query(
            'UPDATE applications SET company = $1, role = $2, status = $3, notes = $4, deadline = $5 WHERE id = $6 AND user_id = $7 RETURNING *',
            [company, role, status, notes, deadline, id, TEMP_USER_ID]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Application not found" });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

//DELETE
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING *',
            [id, TEMP_USER_ID]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Application not found" });
        }
        res.json({ message: "Application deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
