# Printer Server — Mais Sabor

Servidor local (Node.js + TypeScript + Express) responsável por enviar comandos ESC/POS
para a impressora térmica da pizzaria. O painel administrativo (`PAINEl_ADM_MAIS_SABOR`)
já está configurado para chamar este servidor em `http://localhost:3333`
(ver `src/utils/baseUrl.ts` → `baseUrlImpression`).

## Rotas expostas

| Método | Rota            | Descrição                                              |
|--------|-----------------|----------------------------------------------------------|
| GET    | `/pr/status`    | Testa a conexão e imprime um cupom de teste             |
| POST   | `/pr/print`     | Imprime um pedido (`body`: objeto `Pedido`)              |
| POST   | `/pr/low-stock` | Imprime relatório de estoque baixo (`body`: `{ items }`) |

## Eventos Socket.IO

O servidor também sobe um servidor Socket.IO na mesma porta (`ws://localhost:3333`),
permitindo que o painel acompanhe o status da impressora e dos trabalhos de impressão
em tempo real, sem precisar dar refresh ou ficar chamando `/pr/status` manualmente.

| Evento              | Quando dispara                                                  | Payload                                                        |
|---------------------|-------------------------------------------------------------------|-----------------------------------------------------------------|
| `printer:status`    | Ao conectar e a cada `PRINTER_HEARTBEAT_INTERVAL` (padrão 15s)   | `{ connected, interface, checkedAt, error? }`                   |
| `print:job:start`   | Início de um teste, pedido ou relatório de estoque baixo        | `{ type: "test"\|"order"\|"low-stock", code?, count?, at }`      |
| `print:job:success` | Job concluído com sucesso                                        | `{ type, code?, count?, message?, at }`                          |
| `print:job:error`   | Job falhou (impressora offline, erro de comunicação, etc.)      | `{ type, code?, message, at }`                                   |

## Instalação

### Instalação rápida (recomendada para um computador novo)

1. Copie a pasta `printer` inteira (ou clone o repositório) para o computador.
2. Instale o [Node.js](https://nodejs.org/) se ainda não tiver.
3. Dê duplo-clique em **`install.bat`**.

   Ele sozinho vai:
   - criar o `.env` a partir do `.env.example` (se ainda não existir);
   - rodar `npm install`;
   - compilar o projeto (`npm run build`);
   - registrar o servidor para iniciar automaticamente no login do Windows
     (chama `scripts/install-autostart.ps1`, ver seção abaixo).
4. Edite o `.env` gerado e ajuste `PRINTER_INTERFACE` para a impressora
   desse computador (ver seção **Configuração**).

### Instalação manual

```bash
cd printer
npm install
```

## Configuração

1. Copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Ajuste `PRINTER_INTERFACE` de acordo com a sua impressora:
   - **Impressora USB instalada como fila no Windows (caso padrão daqui)**:
     `winprinter:Nome-Exato-Da-Fila-No-Windows`
     - Não depende de módulo nativo: os bytes ESC/POS são enviados direto via `winspool.drv`
       (modo RAW) usando o script `scripts/send-raw.ps1`.
     - A impressora precisa existir como fila em *Configurações → Impressoras e scanners*
       (`Get-Printer` no PowerShell lista o nome exato). Se a impressora USB não aparecer
       lá, mas aparecer no Gerenciador de Dispositivos, crie a fila manualmente:
       ```powershell
       Add-PrinterDriver -Name "Generic / Text Only"
       Add-Printer -Name "POS-80" -DriverName "Generic / Text Only" -PortName "USB001"
       ```
       (o nome da porta USB, ex. `USB001`, aparece em `Get-PrinterPort`).
   - **Impressora de rede**: `tcp://<ip-da-impressora>:9100`
   - **Impressora via módulo nativo `printer`**: `printer:Nome-Exato-No-Painel-de-Impressoras`
     - Requer ferramentas de build (Visual Studio Build Tools com "Desktop development with C++")
       e `npm install printer`. Use apenas se `winprinter:` não funcionar no seu ambiente.
   - **USB direto (Linux/Mac)**: `/dev/usb/lp0`

## Rodando

```bash
npm run dev     # desenvolvimento (ts-node-dev, recarrega automaticamente)
npm run build   # compila para dist/
npm start        # roda o build compilado (dist/server.js)
```

O servidor sobe em `http://localhost:3333` (ou na porta definida em `PORT`).

## Testando

Com o servidor rodando, clique em "Iniciar Teste" na tela **Printer** do painel
(ou acesse `GET http://localhost:3333/pr/status` diretamente). Se a impressora
estiver conectada, deve sair um cupom de teste informando que o servidor está online.

## Iniciar automaticamente com o Windows

1. Compile o projeto (`npm run build`) para gerar `dist/server.js`.
2. Rode uma vez o instalador de autostart:
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\install-autostart.ps1
   ```
   Isso cria um atalho para `start-server.bat` na pasta Startup do usuário
   (`shell:startup`), então o servidor sobe sozinho a cada login no Windows.
3. `start-server.bat` (que também pode ser executado manualmente a qualquer momento):
   - inicia `node dist/server.js` em segundo plano, sem janela visível;
   - se `dist/server.js` não existir ainda, roda `npm run build` primeiro;
   - se a porta já estiver em uso, entende que o servidor já está rodando e não sobe outra instância;
   - aguarda a porta responder (até 30s) e então mostra uma notificação do
     Windows (balão) avisando que o servidor terminou de iniciar (ou que falhou,
     em caso de timeout).

Para remover o autostart, apague o atalho `PrinterServer.lnk` da pasta Startup
(`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup`).
