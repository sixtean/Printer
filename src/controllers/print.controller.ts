import { Request, Response } from "express";
import PrintService from "../services/print.service";

export class PrintController {
    async status(req: Request, res: Response) {
        try {
            const result = await PrintService.testPrinter();
            return res.json(result);
        } catch (error: any) {
            console.error("Erro ao testar impressora: ", error.message);
            return res.status(500).json({ error: error.message || "Erro ao testar impressora" });
        }
    }

    async print(req: Request, res: Response) {
        try {
            console.log("Pedido recebido para impressao:", req.body);
            const result = await PrintService.imprimirPedido(req.body);
            return res.json(result);
        } catch (error: any) {
            console.error("Erro ao imprimir pedido: ", error.message);
            return res.status(500).json({ error: error.message || "Erro ao imprimir pedido" });
        }
    }

    async lowStock(req: Request, res: Response) {
        try {
            const items = req.body?.items || [];
            const result = await PrintService.imprimirEstoqueBaixo(items);
            return res.json(result);
        } catch (error: any) {
            console.error("Erro ao imprimir estoque baixo: ", error.message);
            return res.status(500).json({ error: error.message || "Erro ao imprimir estoque baixo" });
        }
    }
}
