import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import routes from "./routes";

const app = express();
const PORT = process.env.PORT || 3000;
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Chapa payment API" });
});

app.use("/api", routes);

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
  console.log(`Frontend expected at ${frontendUrl}`);
});
