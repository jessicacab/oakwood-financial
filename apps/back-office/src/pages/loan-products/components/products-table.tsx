import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { useState } from 'react';
import type { LoanProduct } from '@/types/loan-product.types';
import { useDeleteLoanProduct } from '@/hooks';
import { TermsPanel } from './terms-panel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ProductsTableProps {
  data: LoanProduct[];
  onEdit: (productId: string) => void;
}

function fmt(val: string) {
  return `$${parseFloat(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
}

function fmtPct(val: string) {
  return `${(parseFloat(val) * 100).toFixed(2)}%`;
}

const columns: ColumnDef<LoanProduct>[] = [
  {
    accessorKey: 'name',
    header: 'Product Name',
    cell: ({ getValue }) => <span className="font-medium text-neutral-900">{getValue<string>()}</span>,
  },
  { accessorKey: 'currency', header: 'Currency' },
  {
    accessorKey: 'minAmount',
    header: 'Min Amount',
    cell: ({ getValue }) => fmt(getValue<string>()),
  },
  {
    accessorKey: 'maxAmount',
    header: 'Max Amount',
    cell: ({ getValue }) => fmt(getValue<string>()),
  },
 
  {
    accessorKey: 'terms',
    header: 'Terms',
    cell: ({ getValue }) => {
      const terms = getValue<LoanProduct['terms']>() ?? [];
      return (
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
          {terms.length} option{terms.length !== 1 ? 's' : ''}
        </span>
      );
    },
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    cell: ({ getValue }) => (
      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
        getValue<boolean>() ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
      }`}>
        {getValue<boolean>() ? 'Active' : 'Inactive'}
      </span>
    ),
  },
  {
    id: 'actions',
    header: '',
    cell: () => null, // rendered in expanded row
  },
];

export function ProductsTable({ data, onEdit }: ProductsTableProps) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { mutate: remove, isPending: isRemoving } = useDeleteLoanProduct();

  const pendingDeleteProduct = data.find((p) => p.id === pendingDeleteId);

  function handleConfirmDelete() {
    if (!pendingDeleteId) return;
    remove(pendingDeleteId, { onSettled: () => setPendingDeleteId(null) });
  }

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="space-y-3">
      <input
        value={globalFilter}
        onChange={(e) => setGlobalFilter(e.target.value)}
        placeholder="Search products…"
        className="border border-neutral-200 rounded-lg px-3 py-2 text-sm w-full max-w-xs outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-colors bg-white"
      />
      <div className="rounded-xl border border-neutral-100 overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-100">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400 cursor-pointer select-none"
                    onClick={h.column.getToggleSortingHandler()}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                    {h.column.getIsSorted() === 'asc' ? ' ↑' : h.column.getIsSorted() === 'desc' ? ' ↓' : ''}
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400 w-24">Actions</th>
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {table.getRowModel().rows.map((row) => {
              const product = row.original;
              const isExpanded = expandedId === product.id;
              return (
                <>
                  <tr
                    key={row.id}
                    className="hover:bg-neutral-50 cursor-pointer transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : product.id)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-neutral-700">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                          onClick={() => onEdit(product.id)}
                        >
                          Edit
                        </button>
                        <button
                          className="text-xs text-neutral-400 hover:text-neutral-700 font-medium"
                          onClick={() => setExpandedId(isExpanded ? null : product.id)}
                        >
                          {isExpanded ? 'Collapse' : 'Terms'}
                        </button>
                        <button
                          className="text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-40"
                          disabled={isRemoving}
                          onClick={() => setPendingDeleteId(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${row.id}-expanded`}>
                      <td colSpan={columns.length + 1} className="bg-neutral-50 px-6 py-4 border-t border-neutral-100">
                        <TermsPanel product={product} />
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-sm text-neutral-400">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="px-3 py-1 border border-neutral-200 rounded-lg text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 transition-colors">Previous</button>
        <span className="text-xs text-neutral-400">Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span>
        <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="px-3 py-1 border border-neutral-200 rounded-lg text-xs text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 transition-colors">Next</button>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={!!pendingDeleteId} onOpenChange={(open) => { if (!open) setPendingDeleteId(null); }}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete product</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-medium text-neutral-900">{pendingDeleteProduct?.name}</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter showCloseButton>
            <Button
              variant="destructive"
              disabled={isRemoving}
              onClick={handleConfirmDelete}
            >
              {isRemoving ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
