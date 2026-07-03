import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

const PORT = process.env.PORT || 4000;
const LOGSTASH_URL = process.env.LOGSTASH_URL;

app.get("/health", (req, res) => {
    res.json({
        status: "UP"
    });
});

app.post("/api/logs", async (req, res) => {

    try {

        const log = {
            "@timestamp": req.body.timestamp,
            application: req.body.application,
            environment: "DEV",
            framework: "React",
            version: "1.0.0",
            category: req.body.type,
            level: req.body.level,
            message: req.body.message,
            request: {
                method: req.body.method,
                url: req.body.url
            },
            browser: {
                userAgent: req.headers["user-agent"],
                ip: req.ip
            },
            stack: req.body.stack,
            receivedAt: new Date().toISOString()
        }       

        console.log(log);

        const response = await fetch(LOGSTASH_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(log)
        });

        if (!response.ok) {

            throw new Error("Failed to send to Logstash");
        }

        res.status(202).json({

            success: true
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            success: false
        });
    }

});

app.listen(PORT, () => {

    console.log(`Logger API running on port ${PORT}`);
});