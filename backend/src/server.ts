import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import connectDB from "./config/database";
import authRoutes from "./routes/auth.routes";
import providerRoutes from "./routes/provider.routes";
import seekerRoutes from "./routes/seeker.routes";
import locationRoutes from "./routes/location.routes";
import profileRoutes from "./routes/profile.routes";
import adminRoutes from "./routes/admin.routes";
import reportRoutes from "./routes/report.routes";
import complaintRoutes from "./routes/complaint.routes";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/seekers", seekerRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/complaints", complaintRoutes);

const PORT = process.env.PORT || 5000;

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "VoltMate API is running",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`VoltMate API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
export = app;