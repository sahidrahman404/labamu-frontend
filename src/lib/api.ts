import type { Product, PreviewInvoiceRequest, PreviewInvoiceResponse, ValidationError, SupportedCurrency } from './types';

const API_BASE = "http://localhost:8000/api";

export type { Product, PreviewInvoiceRequest, PreviewInvoiceResponse, ValidationError };
export type Currency = SupportedCurrency;

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE}/products`);
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

export async function previewInvoice(
  request: PreviewInvoiceRequest,
): Promise<PreviewInvoiceResponse> {
  const res = await fetch(`${API_BASE}/invoices/preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) {
    const error: ValidationError = await res.json();
    throw error;
  }
  return res.json();
}