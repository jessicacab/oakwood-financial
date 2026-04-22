import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, FieldLabel, FieldError, FieldDescription } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ProductFormSchema,
  type ProductFormValues,
  type LoanProduct,
} from '@/types/loan-product.types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function productToFormValues(product: LoanProduct): ProductFormValues {
  return {
    name: product.name,
    currency: product.currency,
    minAmount: parseFloat(product.minAmount),
    maxAmount: parseFloat(product.maxAmount),
    originationFee: parseFloat(product.originationFee),
    lateFeeFixed: parseFloat(product.lateFeeFixed),
    lateFeeDailyRate: parseFloat(product.lateFeeDailyRate),
    gracePeriodDays: product.gracePeriodDays,
    isActive: product.isActive,
  };
}

export const PRODUCT_FORM_DEFAULTS: ProductFormValues = {
  name: '',
  currency: 'ILS',
  minAmount: 0,
  maxAmount: 0,
  originationFee: 0,
  lateFeeFixed: 0,
  lateFeeDailyRate: 0,
  gracePeriodDays: 0,
  isActive: true,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductFormProps {
  /** Pre-fills the form. Presence also switches UI labels to "edit" mode. */
  defaultValues?: LoanProduct;
  onSubmit: (values: ProductFormValues) => void;
  isPending: boolean;
  /** Optional server-level error to display above form */
  serverError?: string;
  onCancel?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ProductForm({
  defaultValues,
  onSubmit,
  isPending,
  serverError,
  onCancel,
}: ProductFormProps) {
  const isEditing = !!defaultValues;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(ProductFormSchema),
    defaultValues: defaultValues ? productToFormValues(defaultValues) : PRODUCT_FORM_DEFAULTS,
  });
  const onError = () => {
    console.log('Validation errors:', form.formState.errors);
  };
  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, onError)}
      className="space-y-5 rounded-xl border border-neutral-100 bg-white p-6"
    >
      <h2 className="text-sm font-semibold text-neutral-900">
        {isEditing ? `Edit — ${defaultValues.name}` : 'New Loan Product'}
      </h2>

      {serverError && (
        <p className="rounded-lg bg-red-50 border border-red-100 px-3 py-2 text-sm text-red-600">{serverError}</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Name */}
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field className="col-span-full" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Product Name <span className="text-red-500">*</span>
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="e.g. Personal Loan – Small"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Currency */}
        <Controller
          control={form.control}
          name="currency"
          render={({ field, fieldState }) => (
            <Field className="col-span-full" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Currency</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange} name={field.name}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ILS">ILS</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="CAD">CAD</SelectItem>
                  <SelectItem value="AUD">AUD</SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Min Amount */}
        <Controller
          control={form.control}
          name="minAmount"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Min Amount ($) <span className="text-red-500">*</span>
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="number"
                min={0}
                step={0.01}
                placeholder="500"
                onChange={(e) => field.onChange(Number(e.target.value))}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Max Amount */}
        <Controller
          control={form.control}
          name="maxAmount"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Max Amount ($) <span className="text-red-500">*</span>
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="number"
                min={0}
                step={0.01}
                placeholder="10000"
                onChange={(e) => field.onChange(Number(e.target.value))}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* isActive */}
        <Controller
          control={form.control}
          name="isActive"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-full flex flex-row items-center gap-3 rounded-xl border border-neutral-100 p-3 bg-neutral-50"
              data-invalid={fieldState.invalid}
              orientation="horizontal"
            >
              <Checkbox
                id={field.name}
                name={field.name}
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-invalid={fieldState.invalid}
              />
              <div>
                <FieldLabel htmlFor={field.name}>Active</FieldLabel>
                <FieldDescription>
                  Inactive products won't appear in loan application forms.
                </FieldDescription>
              </div>
            </Field>
          )}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isPending}>
          {isPending
            ? isEditing
              ? 'Saving…'
              : 'Creating…'
            : isEditing
              ? 'Save Changes'
              : 'Create Product'}
        </Button>
      </div>
    </form>
  );
}
