import { useState } from 'react';
import { useLoanProducts } from '@/hooks';
import { ProductsTable } from './components/products-table';
import { CreateProductForm } from './components/create-product-form';
import { EditProductForm } from './components/edit-product-form';
import { CheckDiscountingProductsTable } from './components/check-discounting-products-table';

type Tab = 'loan' | 'check';
type PageMode = 'list' | 'create' | 'edit';

export function LoanProductsPage() {
  const { data: products = [], isLoading, isError } = useLoanProducts();
  const [tab, setTab] = useState<Tab>('loan');
  const [mode, setMode] = useState<PageMode>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  function handleEdit(productId: string) {
    setEditingId(productId);
    setMode('edit');
  }

  function handleDone() {
    setMode('list');
    setEditingId(null);
  }

  function handleTabChange(next: Tab) {
    setTab(next);
    handleDone();
  }

  if (isLoading) return <p className="text-sm text-neutral-400">Loading products...</p>;
  if (isError) return <p className="text-sm text-red-500">Failed to load products.</p>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">Products</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Configure and manage products</p>
        </div>

        {tab === 'loan' && mode === 'list' && (
          <button
            onClick={() => setMode('create')}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            + New Product
          </button>
        )}

        {tab === 'loan' && mode !== 'list' && (
          <button
            onClick={handleDone}
            className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 transition-colors"
          >
            ← Back to list
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-100">
        {([
          { key: 'loan', label: 'Loan Products' },
          { key: 'check', label: 'Check Discounting Products' },
        ] as { key: Tab; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => handleTabChange(key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === key
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-neutral-500 hover:text-neutral-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loan Products Tab */}
      {tab === 'loan' && (
        <>
          {mode === 'create' && (
            <CreateProductForm onSuccess={handleDone} onCancel={handleDone} />
          )}

          {mode === 'edit' && editingId && (
            <EditProductForm productId={editingId} onSuccess={handleDone} onCancel={handleDone} />
          )}

          {mode === 'list' && (
            <ProductsTable data={products} onEdit={handleEdit} />
          )}
        </>
      )}

      {/* Check Discounting Products Tab */}
      {tab === 'check' && (
        <CheckDiscountingProductsTable />
      )}
    </div>
  );
}
