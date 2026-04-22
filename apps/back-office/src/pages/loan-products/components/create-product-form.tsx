import { useState } from 'react';
import { useCreateLoanProduct } from '@/hooks';
import type { LoanProduct } from '@/types/loan-product.types';
import type { ProductFormValues } from '@/types/loan-product.types';
import { ProductForm } from './product-form';
import { TermsPanel } from './terms-panel';
import { Button } from '@/components/ui/button';

interface CreateProductFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * Owns the create mutation.
 * Phase 1 — ProductForm: user fills in product details and submits.
 * Phase 2 — Terms: after product is created, stay on page to add term options.
 *            User clicks "Done" when finished.
 */
export function CreateProductForm({ onSuccess, onCancel }: CreateProductFormProps) {
  const [createdProduct, setCreatedProduct] = useState<LoanProduct | null>(null);
  const [serverError, setServerError] = useState('');

  const { mutate: create, isPending } = useCreateLoanProduct();

  function handleSubmit(values: ProductFormValues) {
    setServerError('');
    create(values, {
      onSuccess: (product) => setCreatedProduct(product),
      onError: (err) => setServerError((err as Error).message ?? 'Failed to create product.'),
    });
  }

  // ── Phase 2: product created, now manage terms ─────────────────────────────
  if (createdProduct) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          ✓ <span className="font-medium">{createdProduct.name}</span> created. Add term options
          below, then click Done.
        </div>

        <div className="rounded-xl border border-neutral-100 bg-white p-6">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-neutral-400">Term Options</h3>
          <TermsPanel product={createdProduct} />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setCreatedProduct(null)}>
            Add Another Product
          </Button>
          <Button onClick={() => onSuccess?.()}>Done</Button>
        </div>
      </div>
    );
  }

  // ── Phase 1: product form ──────────────────────────────────────────────────
  return (
    <ProductForm
      onSubmit={handleSubmit}
      isPending={isPending}
      serverError={serverError}
      onCancel={onCancel}
    />
  );
}
