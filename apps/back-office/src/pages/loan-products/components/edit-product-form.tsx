import { useState } from 'react';
import { useLoanProduct, useUpdateLoanProduct } from '@/hooks';
import type { ProductFormValues } from '@/types/loan-product.types';
import { ProductForm } from './product-form';
import { TermsPanel } from './terms-panel';

interface EditProductFormProps {
  productId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * Owns the update mutation.
 * Fetches the full product (including terms) by ID, then renders:
 *  - ProductForm pre-filled with the product's current values
 *  - TermsPanel to manage interest-rate terms inline
 */
export function EditProductForm({ productId, onSuccess, onCancel }: EditProductFormProps) {
  const { data: product, isLoading, isError } = useLoanProduct(productId);
  const { mutate: update, isPending } = useUpdateLoanProduct();
  const [serverError, setServerError] = useState('');

  function handleSubmit(values: ProductFormValues) {
    setServerError('');
    update(
      { ...values, id: productId },
      {
        onSuccess: () => onSuccess?.(),
        onError: (err) => setServerError((err as Error).message ?? 'Failed to update product.'),
      },
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-xl border border-neutral-100 bg-white p-6">
        <div className="flex items-center gap-3 text-sm text-neutral-500">
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
          Loading product…
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="rounded-xl border border-neutral-100 bg-white p-6">
        <p className="text-sm text-red-500">Failed to load product. Please try again.</p>
        {onCancel && (
          <button
            onClick={onCancel}
            className="mt-3 text-sm text-neutral-500 underline hover:text-neutral-700"
          >
            Go back
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Product fields */}
      <ProductForm
        defaultValues={product}
        onSubmit={handleSubmit}
        isPending={isPending}
        serverError={serverError}
        onCancel={onCancel}
      />

      {/* Terms management */}
      <div className="rounded-xl border border-neutral-100 bg-white p-6">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-neutral-400">Term Options</h3>
        <TermsPanel product={product} />
      </div>
    </div>
  );
}
