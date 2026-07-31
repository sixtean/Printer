// CORS_ORIGIN aceita uma ou mais origens separadas por virgula
// (ex: https://maissabor.netlify.app,http://localhost:5173),
// usado tanto pelo Express (rotas /pr) quanto pelo Socket.IO.
export function resolveCorsOrigin(): string | string[] {
    const raw = process.env.CORS_ORIGIN || "*";
    const origins = raw
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

    if (origins.length === 0 || (origins.length === 1 && origins[0] === "*")) {
        return "*";
    }

    return origins;
}
