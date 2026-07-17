export function toTitleCase(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getAssetIconUrl(symbol: string): string {
  if (symbol === "USD") symbol = "USDT";
  return `https://crypto-api-guwm.onrender.com/assets/${symbol.toLowerCase()}.svg`;
}

const CRYPTO_SYMBOL_MAP = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  USDT: "Tether",
  BNB: "Binance Coin",
  SOL: "Solana",
  XRP: "Ripple",
  ADA: "Cardano",
  DOGE: "Dogecoin",
  TRX: "TRON",
  MATIC: "Polygon",
  DOT: "Polkadot",
  LTC: "Litecoin",
  SHIB: "Shiba Inu",
  AVAX: "Avalanche",
  UNI: "Uniswap",
  ATOM: "Cosmos",
  LINK: "Chainlink",
  XLM: "Stellar",
  BCH: "Bitcoin Cash",
  APT: "Aptos",
  USD: "US Dollar",
} as const;

type CryptoSymbol = keyof typeof CRYPTO_SYMBOL_MAP;

export function getCryptoName(symbol: string): string {
  const upper = symbol.toUpperCase() as CryptoSymbol;
  return CRYPTO_SYMBOL_MAP[upper] ?? upper;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  NGN: "₦",
  CAD: "CA$",
  AUD: "A$",
};

export function getCurrencySymbol(code?: string): string {
  return CURRENCY_SYMBOLS[code ?? "USD"] ?? "$";
}

export function formatCurrency(value: number, currencyCode?: string): string {
  const symbol = getCurrencySymbol(currencyCode);
  return `${symbol}${value.toFixed(2)}`;
}

