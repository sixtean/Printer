import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import printRouter from "./routes/print.routes";
import { initSocket } from "./socket";
import { startHeartbeat } from "./services/heartbeat.service";
import { resolveCorsOrigin } from "./config/cors";

const app = express();

// Chrome exige esse header para permitir que uma página pública (ex: painel no Netlify)
// acesse um servidor rodando em localhost/rede privada (Private Network Access).
// Sem isso, o preflight OPTIONS é bloqueado silenciosamente e a requisição nunca chega aqui.
// Precisa vir ANTES do cors(), pois o cors() já responde e encerra o OPTIONS sem chamar next().
app.use((req, res, next) => {
    if (req.headers["access-control-request-private-network"]) {
        res.setHeader("Access-Control-Allow-Private-Network", "true");
    }
    next();
});

app.use(
    cors({
        origin: resolveCorsOrigin(),
    })
);

app.use(express.json());

app.use("/pr", printRouter);

const PORT = Number(process.env.PORT) || 3333;

const httpServer = http.createServer(app);
initSocket(httpServer);
startHeartbeat();

httpServer.listen(PORT, () => {
    console.log(`Servidor de impressão rodando em http://localhost:${PORT}`);
    console.log(`Socket.IO ativo em ws://localhost:${PORT}`);
});
