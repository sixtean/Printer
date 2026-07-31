import { getPrinter } from "../config/printer";
import { emitPrinterStatus } from "../socket";

const INTERVAL_MS = Number(process.env.PRINTER_HEARTBEAT_INTERVAL) || 15000;

async function checkPrinter() {
    try {
        const printer = getPrinter();
        const connected = await printer.isPrinterConnected();

        emitPrinterStatus({
            connected,
            interface: process.env.PRINTER_INTERFACE,
            checkedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        emitPrinterStatus({
            connected: false,
            interface: process.env.PRINTER_INTERFACE,
            checkedAt: new Date().toISOString(),
            error: error.message || "Erro ao verificar a impressora",
        });
    }
}

export function startHeartbeat() {
    checkPrinter();
    return setInterval(checkPrinter, INTERVAL_MS);
}
