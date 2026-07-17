import "dotenv/config";
import express from "express";
import cors from "cors";
import printRouter from "./routes/print.routes";

const app = express();

app.use(
    cors({
        origin: process.env.CORS_ORIGIN || "*",
    })
);
app.use(express.json());

app.use("/pr", printRouter);

const PORT = Number(process.env.PORT) || 3333;

app.listen(PORT, () => {
    console.log(`Servidor de impressão rodando em http://localhost:${PORT}`);
});
