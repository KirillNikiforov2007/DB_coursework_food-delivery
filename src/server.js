import express from "express";
import { prisma } from "./db.js";
import customerRoutes from "./routes/customerRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import restaurantRoutes from "./routes/restaurantRoutes.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use("/api/orders", orderRoutes);
app.use("/api/restaurants", restaurantRoutes);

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

app.use("/api/customers", customerRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

app.use((error, req, res, next) => {
  console.error(error);

  res.status(error.statusCode || 500).json({
    error: error.statusCode ? error.message : "Internal server error"
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});