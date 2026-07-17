import { spawn } from "child_process";
import { writeFile, unlink, mkdtemp } from "fs/promises";
import { tmpdir } from "os";
import path from "path";

const SCRIPT_PATH = path.resolve(__dirname, "..", "..", "scripts", "send-raw.ps1");

function runPowerShell(args: string[]): Promise<{ code: number; stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
        const ps = spawn("powershell.exe", [
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            ...args,
        ]);

        let stdout = "";
        let stderr = "";

        ps.stdout.on("data", (chunk) => (stdout += chunk.toString()));
        ps.stderr.on("data", (chunk) => (stderr += chunk.toString()));

        ps.on("error", reject);
        ps.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
    });
}

/**
 * Interface do node-thermal-printer que envia o buffer ESC/POS direto para uma fila
 * de impressão local do Windows via winspool.drv (StartDocPrinter em modo RAW),
 * sem depender do módulo nativo `printer` (que exige node-gyp/Visual Studio Build Tools).
 */
export class WindowsRawPrinterInterface {
    constructor(private printerName: string) {}

    async isPrinterConnected(): Promise<boolean> {
        const { stdout } = await runPowerShell([
            "-Command",
            `$p = Get-Printer -Name '${this.printerName.replace(/'/g, "''")}' -ErrorAction SilentlyContinue; if ($p) { Write-Output 'FOUND' }`,
        ]);

        return stdout.includes("FOUND");
    }

    async execute(buffer: Buffer): Promise<string> {
        const dir = await mkdtemp(path.join(tmpdir(), "mais-sabor-print-"));
        const filePath = path.join(dir, "cupom.bin");

        await writeFile(filePath, buffer);

        try {
            const { code, stderr } = await runPowerShell([
                "-File",
                SCRIPT_PATH,
                "-PrinterName",
                this.printerName,
                "-FilePath",
                filePath,
            ]);

            if (code !== 0) {
                throw new Error(stderr.trim() || `Falha ao imprimir (código ${code})`);
            }

            return "Enviado para a impressora";
        } finally {
            await unlink(filePath).catch(() => {});
        }
    }
}
