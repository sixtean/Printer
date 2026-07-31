import { getPrinter } from "../config/printer";
import { Pedido, LowStockItem } from "../types/print";
import { emitPrinterStatus, emitPrintJob } from "../socket";

const PAYMENT_LABELS: Record<string, string> = {
    pix: "PIX",
    card: "Cartão",
    cash: "Dinheiro",
};

function formatCurrency(value?: number) {
    return Number(value ?? 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

function formatDateTime(iso?: string) {
    const date = iso ? new Date(iso) : new Date();
    return date.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

class PrintService {
    async testPrinter() {
        emitPrintJob("print:job:start", { type: "test" });

        try {
            const printer = getPrinter();
            const connected = await printer.isPrinterConnected();

            emitPrinterStatus({
                connected,
                interface: process.env.PRINTER_INTERFACE,
                checkedAt: new Date().toISOString(),
            });

            if (!connected) {
                throw new Error("Impressora não encontrada. Verifique a conexão e o PRINTER_INTERFACE configurado.");
            }

            printer.clear();
            printer.alignCenter();
            printer.bold(true);
            printer.println("MAIS SABOR");
            printer.bold(false);
            printer.println("Teste de impressao");
            printer.drawLine();
            printer.alignLeft();
            printer.println(`Data: ${formatDateTime()}`);
            printer.println("Status do servidor: ONLINE");
            printer.println("Status da impressora: CONECTADA");
            printer.drawLine();
            printer.alignCenter();
            printer.println("Servidor de impressao SNOWX");
            printer.cut();

            await printer.execute();

            emitPrintJob("print:job:success", { type: "test", message: "Teste enviado para a impressora" });

            return { status: "ok", connected: true, message: "Teste enviado para a impressora" };
        } catch (error: any) {
            emitPrintJob("print:job:error", { type: "test", message: error.message });
            throw error;
        }
    }

    async imprimirPedido(pedido: Pedido) {
        if (!pedido) {
            throw new Error("Pedido inválido");
        }

        emitPrintJob("print:job:start", { type: "order", code: pedido.code || pedido.id });

        try {
            const printer = getPrinter();
            printer.clear();

            printer.alignCenter();
            printer.bold(true);
            printer.setTextDoubleHeight();
            printer.println("MAIS SABOR");
            printer.setTextNormal();
            printer.println("Pedido");
            printer.bold(false);
            printer.drawLine();

            printer.alignLeft();
            printer.println(`Codigo: ${pedido.code || pedido.id}`);
            printer.println(`Cliente: ${pedido.cliente || "-"}`);
            if (pedido.endereco) {
                printer.println(`Endereco: ${pedido.endereco}`);
            }
            printer.println(`Data: ${formatDateTime(pedido.criadoEm)}`);
            printer.drawLine();

            const itens = pedido.itens || [];
            if (itens.length === 0) {
                printer.println("Sem itens.");
            } else {
                itens.forEach((item) => {
                    const linhaEsquerda = `${item.quantidade}x ${item.nome}`;
                    const linhaDireita =
                        item.preco !== undefined ? formatCurrency(item.preco * item.quantidade) : "";

                    printer.leftRight(linhaEsquerda, linhaDireita);

                    if (item.observacao) {
                        printer.println(`  Obs: ${item.observacao}`);
                    }
                });
            }

            printer.drawLine();

            if (pedido.observacao) {
                printer.println(`Observacao: ${pedido.observacao}`);
                printer.drawLine();
            }

            printer.bold(true);
            printer.leftRight("TOTAL", formatCurrency(pedido.total));
            printer.bold(false);

            printer.println(`Pagamento: ${PAYMENT_LABELS[pedido.paymentMethod || ""] || "-"}`);

            if (pedido.paymentMethod === "cash" && pedido.troco) {
                printer.println(`Troco para: ${formatCurrency(pedido.troco)}`);

                const valorTroco = pedido.troco - (pedido.total ?? 0);
                if (valorTroco > 0) {
                    printer.bold(true);
                    printer.leftRight("Troco a devolver:", formatCurrency(valorTroco));
                    printer.bold(false);
                }
            }

            if (pedido.alert) {
                printer.drawLine();
                printer.bold(true);
                printer.println(`ATENCAO: ${pedido.alert}`);
                printer.bold(false);
            }

            printer.drawLine();
            printer.alignCenter();
            printer.println("Obrigado pela preferencia!");
            printer.cut();

            await printer.execute();

            emitPrintJob("print:job:success", { type: "order", code: pedido.code || pedido.id });

            return { status: "ok" };
        } catch (error: any) {
            emitPrintJob("print:job:error", {
                type: "order",
                code: pedido.code || pedido.id,
                message: error.message,
            });
            throw error;
        }
    }

    async imprimirEstoqueBaixo(items: LowStockItem[]) {
        emitPrintJob("print:job:start", { type: "low-stock", count: items?.length || 0 });

        try {
            const printer = getPrinter();
            printer.clear();

            printer.alignCenter();
            printer.bold(true);
            printer.println("MAIS SABOR");
            printer.println("Estoque baixo");
            printer.bold(false);
            printer.println(formatDateTime());
            printer.drawLine();

            printer.alignLeft();

            if (!items || items.length === 0) {
                printer.println("Nenhum item com estoque baixo.");
            } else {
                items.forEach((item) => {
                    const minimo = item.category?.min_stock ?? 0;
                    printer.leftRight(item.name, `${item.quantity}/${minimo}`);

                    if (item.category?.name) {
                        printer.println(`  Categoria: ${item.category.name}`);
                    }
                });
            }

            printer.drawLine();
            printer.cut();

            await printer.execute();

            emitPrintJob("print:job:success", { type: "low-stock", count: items?.length || 0 });

            return { status: "ok", count: items?.length || 0 };
        } catch (error: any) {
            emitPrintJob("print:job:error", { type: "low-stock", message: error.message });
            throw error;
        }
    }
}

export default new PrintService();
