export type ItemPedido = {
    nome: string;
    quantidade: number;
    observacao?: string | null;
    preco?: number;
};

export type Pedido = {
    id: string | number;
    code?: string;
    endereco?: string;
    cliente?: string;
    criadoEm?: string;
    status?: "novo" | "preparando" | "saiu" | "finalizado";
    observacao?: string;
    itens?: ItemPedido[];
    total?: number;
    paymentMethod?: "pix" | "card" | "cash";
    paymentStatus?: "approved" | "pending" | "rejected";
    troco?: number;
    alert?: string;
};

export type LowStockItem = {
    name: string;
    quantity: number;
    category?: {
        name?: string;
        min_stock?: number;
    };
};
