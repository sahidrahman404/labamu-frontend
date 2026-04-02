import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getProducts, previewInvoice, type Product, type Currency, type PreviewInvoiceResponse } from '#/lib/api'
import { Trash2, Plus, ShoppingCart } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: InvoicePage,
})

function InvoicePage() {
  const [cart, setCart] = useState<Map<string, number>>(new Map())
  const [currency, setCurrency] = useState<Currency>('IDR')

  const { data: products, isLoading: productsLoading, error: productsError } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  })

  const previewMutation = useMutation({
    mutationFn: (req: { currency: Currency; items: Array<{ productId: string; qty: number }> }) =>
      previewInvoice(req),
    mutationKey: ['preview'],
  })

  const addToCart = (productId: string) => {
    const newCart = new Map(cart)
    const current = newCart.get(productId) || 0
    newCart.set(productId, current + 1)
    setCart(newCart)
  }

  const updateQty = (productId: string, qty: number) => {
    if (qty < 1) {
      const newCart = new Map(cart)
      newCart.delete(productId)
      setCart(newCart)
    } else {
      const newCart = new Map(cart)
      newCart.set(productId, qty)
      setCart(newCart)
    }
  }

  const removeFromCart = (productId: string) => {
    const newCart = new Map(cart)
    newCart.delete(productId)
    setCart(newCart)
  }

  const handlePreview = () => {
    const items = Array.from(cart.entries()).map(([productId, qty]) => ({
      productId,
      qty,
    }))
    previewMutation.mutate({ currency, items })
  }

  if (productsLoading) {
    return (
      <main className="page-wrap px-4 pb-8 pt-14">
        <div className="flex items-center justify-center py-20">
          <p className="text-[var(--sea-ink-soft)]">Loading products...</p>
        </div>
      </main>
    )
  }

  if (productsError) {
    return (
      <main className="page-wrap px-4 pb-8 pt-14">
        <div className="rounded-2xl bg-red-50 p-4 text-red-600">
          <p>Failed to load products: {(productsError as Error).message}</p>
        </div>
      </main>
    )
  }

  const cartItems = products
    ? Array.from(cart.entries())
        .filter(([, qty]) => qty > 0)
        .map(([productId, qty]) => ({
          product: products!.find((p) => p.id === productId)!,
          qty,
        }))
        .filter((item) => item.product)
    : []

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <h1 className="mb-6 text-3xl font-bold text-[var(--sea-ink)]">Invoice Builder</h1>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="island-shell rounded-2xl p-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">Products</h2>
          <div className="space-y-3">
            {products?.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-lg border border-[rgba(23,58,64,0.1)] p-3"
              >
                <div>
                  <p className="font-medium text-[var(--sea-ink)]">{product.name}</p>
                  <p className="text-sm text-[var(--sea-ink-soft)]">
                    {product.priceInIDR.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}
                  </p>
                </div>
                <button
                  onClick={() => addToCart(product.id)}
                  className="flex items-center gap-1 rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-3 py-1.5 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="island-shell rounded-2xl p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[var(--sea-ink)]">
            <ShoppingCart className="h-5 w-5" />
            Cart
          </h2>

          {cartItems.length === 0 ? (
            <p className="text-[var(--sea-ink-soft)]">No items in cart</p>
          ) : (
            <div className="space-y-3">
              {cartItems.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-lg border border-[rgba(23,58,64,0.1)] p-3"
                >
                  <div className="flex-1">
                    <p className="font-medium text-[var(--sea-ink)]">{product.name}</p>
                    <p className="text-sm text-[var(--sea-ink-soft)]">
                      {(product.priceInIDR * qty).toLocaleString('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      value={qty}
                      onChange={(e) => updateQty(product.id, parseInt(e.target.value) || 1)}
                      className="w-16 rounded-md border border-[rgba(23,58,64,0.2)] px-2 py-1 text-center"
                    />
                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="rounded-full p-1.5 text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="mt-4 border-t border-[rgba(23,58,64,0.1)] pt-4">
                <div className="mb-4 flex items-center justify-between">
                  <label className="font-medium text-[var(--sea-ink)]">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="rounded-md border border-[rgba(23,58,64,0.2)] px-3 py-1.5"
                  >
                    <option value="IDR">IDR</option>
                    <option value="USD">USD</option>
                  </select>
                </div>

                <button
                  onClick={handlePreview}
                  disabled={previewMutation.isPending}
                  className="w-full rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)] disabled:opacity-50"
                >
                  {previewMutation.isPending ? 'Loading...' : 'Preview Invoice'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {previewMutation.isError && (
        <section className="mt-8 island-shell rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="mb-2 text-lg font-semibold text-red-600">Error</h2>
          <p className="text-red-600">
            {((previewMutation.error as any)?.message) || 'Failed to preview invoice'}
          </p>
        </section>
      )}

      {previewMutation.data && (
        <section className="mt-8 island-shell rounded-2xl p-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--sea-ink)]">Invoice Preview</h2>

          <div className="mb-6 grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-[rgba(79,184,178,0.1)] p-4">
              <p className="text-sm text-[var(--sea-ink-soft)]">Subtotal (IDR)</p>
              <p className="text-xl font-bold text-[var(--sea-ink)]">
                {previewMutation.data.subtotalIDR.toLocaleString('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                })}
              </p>
            </div>
            <div className="rounded-lg bg-[rgba(47,106,74,0.1)] p-4">
              <p className="text-sm text-[var(--sea-ink-soft)]">Total ({previewMutation.data.currency})</p>
              <p className="text-xl font-bold text-[var(--sea-ink)]">
                {previewMutation.data.totalInCurrency.toLocaleString('en-US', {
                  style: 'currency',
                  currency: previewMutation.data.currency,
                })}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(23,58,64,0.1)]">
                  <th className="pb-2 text-left font-medium text-[var(--sea-ink)]">Product</th>
                  <th className="pb-2 text-right font-medium text-[var(--sea-ink)]">Unit Price (IDR)</th>
                  <th className="pb-2 text-right font-medium text-[var(--sea-ink)]">Qty</th>
                  <th className="pb-2 text-right font-medium text-[var(--sea-ink)]">Total (IDR)</th>
                </tr>
              </thead>
              <tbody>
                {previewMutation.data.items.map((item) => (
                  <tr key={item.productId} className="border-b border-[rgba(23,58,64,0.05)]">
                    <td className="py-2 text-[var(--sea-ink)]">{item.name}</td>
                    <td className="py-2 text-right text-[var(--sea-ink-soft)]">
                      {item.unitPriceIDR.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}
                    </td>
                    <td className="py-2 text-right text-[var(--sea-ink-soft)]">{item.qty}</td>
                    <td className="py-2 text-right text-[var(--sea-ink)]">
                      {item.lineTotalIDR.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}