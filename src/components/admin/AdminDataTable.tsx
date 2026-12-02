'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react';
import { exportRowsToCsv } from '@/lib/admin/adminClientApi';

export interface AdminColumn<T> {
  key: string;
  label: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface AdminDataTableProps<T extends { id: string }> {
  rows: T[];
  columns: AdminColumn<T>[];
  searchPlaceholder?: string;
  statusOptions?: string[];
  getStatus?: (row: T) => string;
  bulkActions?: {
    label: string;
    onApply: (selectedIds: string[]) => void;
    destructive?: boolean;
  }[];
  exportFilename?: string;
  emptyMessage?: string;
  pageSize?: number;
}

export function AdminDataTable<T extends { id: string }>({
  rows,
  columns,
  searchPlaceholder = 'Search records...',
  statusOptions,
  getStatus,
  bulkActions,
  exportFilename,
  emptyMessage = 'No matching records found.',
  pageSize = 10,
}: AdminDataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortColKey, setSortColKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== 'ALL' && getStatus) {
        if (String(getStatus(row)).toUpperCase() !== statusFilter) return false;
      }
      if (q && !JSON.stringify(row).toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [rows, search, statusFilter, getStatus]);

  const sorted = useMemo(() => {
    if (!sortColKey) return filtered;
    const col = columns.find((c) => c.key === sortColKey);
    if (!col?.sortValue) return filtered;
    const getVal = col.sortValue;
    return [...filtered].sort((a, b) => {
      const av = getVal(a);
      const bv = getVal(b);
      if (av === bv) return 0;
      const cmp = av < bv ? -1 : 1;
      return sortAsc ? cmp : -cmp;
    });
  }, [filtered, sortColKey, sortAsc, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleAllVisible = () => {
    const visibleIds = pageRows.map((r) => r.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSort = (col: AdminColumn<T>) => {
    if (!col.sortValue) return;
    if (sortColKey === col.key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortColKey(col.key);
      setSortAsc(true);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#071B3A]/45 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[210px] max-w-sm">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#010611] border border-white/15 focus:border-[#00AEEF] text-xs text-white placeholder-[#94A3B8] outline-none"
            />
          </div>

          {statusOptions && statusOptions.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap max-w-full">
              {['ALL', ...statusOptions].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`px-2.5 py-2 sm:py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === st
                      ? 'bg-[#00AEEF]/20 border-[#00AEEF] text-white'
                      : 'bg-[#010611]/70 border-white/12 text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 &&
            bulkActions?.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  action.onApply(selectedIds);
                  setSelectedIds([]);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  action.destructive
                    ? 'bg-red-500/15 border-red-400/40 text-red-200 hover:bg-red-500/25'
                    : 'bg-[#00AEEF]/15 border-[#00AEEF]/40 text-[#38BDF8] hover:bg-[#00AEEF]/25'
                }`}
              >
                {action.label} ({selectedIds.length})
              </button>
            ))}

          {exportFilename && (
            <button
              type="button"
              onClick={() =>
                exportRowsToCsv(
                  exportFilename,
                  sorted as unknown as Record<string, unknown>[]
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 hover:border-white/30 text-xs font-semibold text-[#CBD5E1] hover:text-white"
            >
              <Download size={13} aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Card List (< 768px) */}
      <div className="md:hidden divide-y divide-white/10">
        {pageRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-sm text-[#94A3B8]">
            {emptyMessage}
          </div>
        ) : (
          pageRows.map((row) => (
            <div key={row.id} className="p-4 space-y-3 hover:bg-white/[0.02]">
              {bulkActions && bulkActions.length > 0 && (
                <label className="inline-flex items-center gap-2 text-[11px] text-[#94A3B8] cursor-pointer">
                  <input
                    type="checkbox"
                    aria-label={`Select row ${row.id}`}
                    checked={selectedIds.includes(row.id)}
                    onChange={() => toggleOne(row.id)}
                    className="w-4 h-4 accent-[#00AEEF]"
                  />
                  <span>Select record</span>
                </label>
              )}
              <div className="space-y-2.5">
                {columns.map((col) => (
                  <div key={col.key} className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      {col.label}
                    </span>
                    <div className="text-xs text-[#F8FAFC] break-words">{col.render(row)}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tablet / Laptop / Desktop Table (≥ 768px) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#041024]/75 text-[10px] font-bold uppercase tracking-[0.1em] text-[#94A3B8]">
              {bulkActions && bulkActions.length > 0 && (
                <th className="py-3 pl-4 pr-2 w-9">
                  <input
                    type="checkbox"
                    aria-label="Select all visible rows"
                    checked={
                      pageRows.length > 0 &&
                      pageRows.every((r) => selectedIds.includes(r.id))
                    }
                    onChange={toggleAllVisible}
                    className="w-3.5 h-3.5 accent-[#00AEEF]"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className={`py-3 px-4 whitespace-nowrap ${col.className || ''}`}>
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      <span>{col.label}</span>
                      <ArrowDownUp size={11} aria-hidden="true" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/8 text-xs">
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (bulkActions?.length ? 1 : 0)}
                  className="py-12 px-4 text-center text-sm text-[#94A3B8]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  {bulkActions && bulkActions.length > 0 && (
                    <td className="py-3.5 pl-4 pr-2">
                      <input
                        type="checkbox"
                        aria-label={`Select row ${row.id}`}
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleOne(row.id)}
                        className="w-3.5 h-3.5 accent-[#00AEEF]"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={`py-3.5 px-4 align-middle ${col.className || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-[#94A3B8]">
        <span>
          Showing <strong className="text-white">{pageRows.length}</strong> of{' '}
          <strong className="text-white">{sorted.length}</strong> records
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded-lg border border-white/12 disabled:opacity-40 hover:border-white/30 text-white"
            aria-label="Previous page"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="tabular-nums">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="p-1.5 rounded-lg border border-white/12 disabled:opacity-40 hover:border-white/30 text-white"
            aria-label="Next page"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
