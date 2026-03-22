// ─────────────────────────────────────────────────────────────
// Shared Types for CryptoEdge Platform
// These types are consumed by both frontend and backend
// ─────────────────────────────────────────────────────────────

// ── Auth ─────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'admin' | 'trader' | 'viewer';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ── Trading ───────────────────────────────────────────────────
export interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  logo?: string;
}

export interface Trade {
  id: string;
  userId: string;
  symbol: string;
  type: TradeType;
  side: TradeSide;
  quantity: number;
  price: number;
  status: TradeStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type TradeType = 'market' | 'limit' | 'stop_loss' | 'take_profit';
export type TradeSide = 'buy' | 'sell';
export type TradeStatus = 'pending' | 'open' | 'filled' | 'cancelled' | 'failed';

export interface Portfolio {
  userId: string;
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  holdings: Holding[];
}

export interface Holding {
  symbol: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercent: number;
}

// ── Market Data ───────────────────────────────────────────────
export interface Ticker {
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  marketCap?: number;
  timestamp: number;
}

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// ── ML Predictions ────────────────────────────────────────────
export interface PricePrediction {
  symbol: string;
  currentPrice: number;
  predictedPrice: number;
  confidence: number;
  horizon: '1h' | '4h' | '1d' | '7d';
  signal: 'strong_buy' | 'buy' | 'neutral' | 'sell' | 'strong_sell';
  generatedAt: string;
}

// ── API Response ──────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ── WebSocket Events ──────────────────────────────────────────
export type WsEventType =
  | 'ticker_update'
  | 'trade_update'
  | 'portfolio_update'
  | 'prediction_update'
  | 'alert_triggered';

export interface WsMessage<T = unknown> {
  event: WsEventType;
  data: T;
  timestamp: number;
}
