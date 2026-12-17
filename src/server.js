import express from "express";
import { prisma } from "./db.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "OK",
      database: "Connected"
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      database: "Disconnected"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
