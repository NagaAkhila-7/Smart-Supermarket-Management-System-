/**
 * App API client for products, trolleys, alerts, dashboard, sales.
 * Uses VITE_APP_API_URL when set (with JWT); otherwise returns mock data.
 */

import { getAuthHeader } from "@/lib/api";
import type { Product, Trolley, Alert, DashboardStats, SalesData, CartItem } from "@/types";
import {
  mockProducts,
  mockTrolleys,
  mockAlerts,
  mockDashboardStats,
  mockSalesData,
  mockCartItems,
  currentCustomer,
  currentTrolley,
} from "@/data/mockData";

const TOKEN_KEY = "smartmart_token";

function getAppBaseUrl(): string {
  const url = import.meta.env.VITE_APP_API_URL;
  return url ? String(url).replace(/\/$/, "") : "";
}

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

async function fetchApp<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const base = getAppBaseUrl();
  if (!base) throw new Error("VITE_APP_API_URL is not set");
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...getAuthHeader(getToken()),
    ...(options.headers as Record<string, string>),
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// --- Products ---

export async function getProducts(): Promise<Product[]> {
  const base = getAppBaseUrl();
  if (base) {
    const list = await fetchApp<Product[]>("/api/products");
    return (Array.isArray(list) ? list : []).map(normalizeProduct);
  }
  return [...mockProducts];
}

export async function createProduct(body: Omit<Product, "id">): Promise<Product> {
  const base = getAppBaseUrl();
  if (base) {
    const created = await fetchApp<Product>("/api/products", {
      method: "POST",
      body: JSON.stringify(body),
    });
    return normalizeProduct(created);
  }
  const newProduct: Product = {
    ...body,
    id: String(Date.now()),
  };
  return newProduct;
}

export async function updateProduct(id: string, body: Partial<Product>): Promise<Product> {
  const base = getAppBaseUrl();
  if (base) {
    const updated = await fetchApp<Product>(`/api/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return normalizeProduct(updated);
  }
  return { ...body, id } as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  const base = getAppBaseUrl();
  if (base) {
    await fetchApp(`/api/products/${id}`, { method: "DELETE" });
    return;
  }
  // mock: no-op
}

function normalizeProduct(p: Record<string, unknown>): Product {
  return {
    id: String(p.id ?? ""),
    barcode: String(p.barcode ?? ""),
    name: String(p.name ?? ""),
    price: Number(p.price ?? 0),
    weight: Number(p.weight ?? 0),
    category: p.category != null ? String(p.category) : undefined,
    imageUrl: p.imageUrl != null ? String(p.imageUrl) : undefined,
  };
}

// --- Trolleys ---

export async function getTrolleys(): Promise<Trolley[]> {
  const base = getAppBaseUrl();
  if (base) {
    const list = await fetchApp<TrolleyDto[]>("/api/trolleys");
    return (Array.isArray(list) ? list : []).map(normalizeTrolley);
  }
  return mockTrolleys.map(withParsedDatesTrolley);
}

export async function getTrolley(id: string): Promise<Trolley | null> {
  const base = getAppBaseUrl();
  if (base) {
    try {
      const t = await fetchApp<TrolleyDto>(`/api/trolleys/${id}`);
      return normalizeTrolley(t);
    } catch {
      return null;
    }
  }
  const found = mockTrolleys.find((t) => t.id === id);
  return found ? withParsedDatesTrolley(found) : null;
}

interface TrolleyDto {
  id?: string;
  status?: string;
  customerId?: string;
  customerName?: string;
  items?: CartItemDto[];
  totalAmount?: number;
  weightVerified?: boolean;
  lastActivity?: string;
}
interface CartItemDto {
  id?: string;
  product?: Product;
  status?: string;
  scannedAt?: string;
}

function normalizeTrolley(t: TrolleyDto): Trolley {
  const items = (t.items ?? []).map((i) => ({
    id: String(i.id ?? ""),
    product: i.product ? normalizeProduct(i.product as Record<string, unknown>) : ({} as Product),
    status: (i.status === "removed" ? "removed" : "added") as "added" | "removed",
    scannedAt: i.scannedAt ? new Date(i.scannedAt) : new Date(),
  }));
  return {
    id: String(t.id ?? ""),
    status: (t.status as Trolley["status"]) ?? "inactive",
    customerId: t.customerId,
    customerName: t.customerName,
    items,
    totalAmount: Number(t.totalAmount ?? 0),
    weightVerified: Boolean(t.weightVerified),
    lastActivity: t.lastActivity ? new Date(t.lastActivity) : new Date(),
  };
}

function withParsedDatesTrolley(t: Trolley): Trolley {
  return {
    ...t,
    lastActivity: t.lastActivity instanceof Date ? t.lastActivity : new Date(t.lastActivity),
    items: t.items.map((i) => ({
      ...i,
      scannedAt: i.scannedAt instanceof Date ? i.scannedAt : new Date(i.scannedAt),
    })),
  };
}

// --- Alerts ---

export async function getAlerts(): Promise<Alert[]> {
  const base = getAppBaseUrl();
  if (base) {
    const list = await fetchApp<AlertDto[]>("/api/alerts");
    return (Array.isArray(list) ? list : []).map(normalizeAlert);
  }
  return mockAlerts.map(withParsedDatesAlert);
}

export async function resolveAlert(id: string): Promise<Alert> {
  const base = getAppBaseUrl();
  if (base) {
    const updated = await fetchApp<AlertDto>(`/api/alerts/${id}/resolve`, {
      method: "PATCH",
    });
    return normalizeAlert(updated);
  }
  const a = mockAlerts.find((x) => x.id === id);
  return a ? { ...a, resolved: true } : ({} as Alert);
}

interface AlertDto {
  id?: string;
  type?: string;
  trolleyId?: string;
  message?: string;
  severity?: string;
  timestamp?: string;
  resolved?: boolean;
}

function normalizeAlert(a: AlertDto): Alert {
  return {
    id: String(a.id ?? ""),
    type: (a.type as Alert["type"]) ?? "system",
    trolleyId: String(a.trolleyId ?? ""),
    message: String(a.message ?? ""),
    severity: (a.severity as Alert["severity"]) ?? "medium",
    timestamp: a.timestamp ? new Date(a.timestamp) : new Date(),
    resolved: Boolean(a.resolved),
  };
}

function withParsedDatesAlert(a: Alert): Alert {
  return {
    ...a,
    timestamp: a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp),
  };
}

// --- Dashboard ---

export async function getDashboardStats(): Promise<DashboardStats> {
  const base = getAppBaseUrl();
  if (base) {
    const stats = await fetchApp<DashboardStats>("/api/dashboard/stats");
    return stats;
  }
  return { ...mockDashboardStats };
}

// --- Sales ---

export async function getSalesData(): Promise<SalesData[]> {
  const base = getAppBaseUrl();
  if (base) {
    const list = await fetchApp<SalesData[]>("/api/sales");
    return Array.isArray(list) ? list : [];
  }
  return [...mockSalesData];
}

// --- Customer (current user trolley / cart) ---

export async function getCurrentCustomerTrolley(): Promise<{ trolley: Trolley; cartItems: CartItem[]; customerName: string } | null> {
  const base = getAppBaseUrl();
  if (base) {
    try {
      const data = await fetchApp<{ trolley: TrolleyDto; cartItems: CartItemDto[]; customerName: string }>("/api/customer/me");
      return {
        trolley: normalizeTrolley(data.trolley ?? {}),
        cartItems: (data.cartItems ?? []).map((i) => ({
          id: String(i.id ?? ""),
          product: i.product ? normalizeProduct(i.product as Record<string, unknown>) : ({} as Product),
          status: (i.status === "removed" ? "removed" : "added") as "added" | "removed",
          scannedAt: i.scannedAt ? new Date(i.scannedAt) : new Date(),
        })),
        customerName: data.customerName ?? "",
      };
    } catch {
      return null;
    }
  }
  return {
    trolley: withParsedDatesTrolley(currentTrolley),
    cartItems: mockCartItems.map((i) => ({
      ...i,
      scannedAt: i.scannedAt instanceof Date ? i.scannedAt : new Date(i.scannedAt),
    })),
    customerName: currentCustomer.name,
  };
}

export function isAppApiConfigured(): boolean {
  return Boolean(getAppBaseUrl());
}
