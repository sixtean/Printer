import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import { resolveCorsOrigin } from "./config/cors";

export type PrinterStatus = {
    connected: boolean;
    interface?: string;
    checkedAt: string;
    error?: string;
};

export type PrintJobType = "test" | "order" | "low-stock";

let io: Server | null = null;

let lastStatus: PrinterStatus = {
    connected: false,
    checkedAt: new Date().toISOString(),
};

export function initSocket(httpServer: HttpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: resolveCorsOrigin(),
        },
    });

    io.on("connection", (socket) => {
        socket.emit("printer:status", lastStatus);

        socket.on("printer:ping", () => {
            socket.emit("printer:status", lastStatus);
        });
    });

    return io;
}

export function emitPrinterStatus(status: PrinterStatus) {
    lastStatus = status;
    io?.emit("printer:status", status);
}

export function emitPrintJob(
    event: "print:job:start" | "print:job:success" | "print:job:error",
    payload: { type: PrintJobType } & Record<string, unknown>
) {
    io?.emit(event, { ...payload, at: new Date().toISOString() });
}
