import { ThermalPrinter, PrinterTypes, CharacterSet } from "node-thermal-printer";
import { WindowsRawPrinterInterface } from "../interfaces/windowsRawPrinter";

function resolvePrinterType(value?: string): PrinterTypes {
    const key = (value || "epson").toLowerCase();

    const map: Record<string, PrinterTypes> = {
        epson: PrinterTypes.EPSON,
        star: PrinterTypes.STAR,
        tanca: PrinterTypes.TANCA,
        daruma: PrinterTypes.DARUMA,
        brother: PrinterTypes.BROTHER,
        custom: PrinterTypes.CUSTOM,
    };

    return map[key] || PrinterTypes.EPSON;
}

function resolveCharacterSet(value?: string): CharacterSet {
    const key = value as keyof typeof CharacterSet;
    return CharacterSet[key] || CharacterSet.PC860_PORTUGUESE;
}

// winprinter:<NomeDaFilaNoWindows> -> envia RAW via winspool.drv, sem depender do
// módulo nativo `printer` (evita a necessidade de node-gyp/Visual Studio Build Tools).
const WIN_PRINTER_REGEX = /^winprinter:(.+)$/i;

function resolveInterface(uri: string): string | WindowsRawPrinterInterface {
    const match = WIN_PRINTER_REGEX.exec(uri);
    if (match) {
        return new WindowsRawPrinterInterface(match[1]);
    }

    return uri;
}

let instance: ThermalPrinter | null = null;

export function getPrinter(): ThermalPrinter {
    if (instance) return instance;

    const printerInterface = process.env.PRINTER_INTERFACE;

    if (!printerInterface) {
        throw new Error(
            "PRINTER_INTERFACE não configurado. Defina no .env (ex: winprinter:POS-80, tcp://192.168.0.50:9100 ou printer:NomeDaImpressora)."
        );
    }

    try {
        instance = new ThermalPrinter({
            type: resolvePrinterType(process.env.PRINTER_TYPE),
            interface: resolveInterface(printerInterface) as any,
            width: Number(process.env.PRINTER_WIDTH) || 48,
            characterSet: resolveCharacterSet(process.env.PRINTER_CHARACTER_SET),
            removeSpecialCharacters: false,
            options: {
                timeout: 5000,
            },
        });
    } catch (error: any) {
        throw new Error(
            `Erro ao inicializar a impressora com interface "${printerInterface}": ${error.message}`
        );
    }

    return instance;
}
