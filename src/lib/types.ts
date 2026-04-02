export type SupportedCurrency = 'IDR' | 'USD';

export type ProductId = string;

export interface Product {
  id: ProductId;
  name: string;
  priceInIDR: number;
}

export interface InvoiceItemRequest {
  productId: ProductId;
  qty: number;
}

export interface PreviewInvoiceRequest {
  currency: SupportedCurrency;
  items: InvoiceItemRequest[];
}

export interface PreviewInvoiceItem {
  productId: ProductId;
  name: string;
  unitPriceIDR: number;
  qty: number;
  lineTotalIDR: number;
}

export interface PreviewInvoiceResponse {
  currency: SupportedCurrency;
  subtotalIDR: number;
  totalInCurrency: number;
  items: PreviewInvoiceItem[];
}

export interface ValidationError {
  message: string;
  field?: string;
  errors?: Array<{
    message: string;
    field?: string;
  }>;
}