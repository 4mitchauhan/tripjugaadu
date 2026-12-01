import { AdminResource } from './rbac';

export interface ApiResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  total?: number;
  message?: string;
}

export async function fetchOverviewApi<T>() {
  const res = await fetch('/api/admin/overview', {
    credentials: 'include',
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, message: json.message || 'Failed to load overview.' } as ApiResult<T>;
  }
  return { ok: true, status: res.status, data: json.data as T };
}

export async function listEntitiesApi<T>(
  resource: AdminResource,
  params?: { q?: string; status?: string; page?: number; limit?: number }
): Promise<ApiResult<T>> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set('q', params.q);
  if (params?.status && params.status !== 'ALL') sp.set('status', params.status);
  if (params?.page) sp.set('page', String(params.page));
  if (params?.limit) sp.set('limit', String(params.limit));

  const query = sp.toString();
  const res = await fetch(`/api/admin/entities/${resource}${query ? `?${query}` : ''}`, {
    credentials: 'include',
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, message: json.message || `Failed to load ${resource}.` };
  }
  return {
    ok: true,
    status: res.status,
    data: json.data as T,
    total: json.total,
  };
}

export async function createEntityApi<T>(
  resource: AdminResource,
  payload: Record<string, unknown>
): Promise<ApiResult<T>> {
  const res = await fetch(`/api/admin/entities/${resource}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, message: json.message || `Could not create ${resource}.` };
  }
  return { ok: true, status: res.status, data: json.data as T };
}

export async function patchEntityApi<T>(
  resource: AdminResource,
  payload: Record<string, unknown>
): Promise<ApiResult<T>> {
  const res = await fetch(`/api/admin/entities/${resource}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, message: json.message || `Could not update ${resource}.` };
  }
  return { ok: true, status: res.status, data: json.data as T };
}

export async function bulkPatchEntitiesApi(
  resource: AdminResource,
  ids: string[],
  updates: Record<string, unknown>
): Promise<ApiResult<{ updatedCount: number }>> {
  const res = await fetch(`/api/admin/entities/${resource}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ ids, updates }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, message: json.message || 'Bulk action failed.' };
  }
  return { ok: true, status: res.status, data: { updatedCount: json.updatedCount || 0 } };
}

export async function deleteEntityApi(
  resource: AdminResource,
  id: string
): Promise<ApiResult<{ deletedId: string }>> {
  const res = await fetch(
    `/api/admin/entities/${resource}?id=${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      credentials: 'include',
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, status: res.status, message: json.message || 'Delete failed.' };
  }
  return { ok: true, status: res.status, data: json };
}

export function exportRowsToCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length || typeof window === 'undefined') return;
  const headers = Object.keys(rows[0]).filter(
    (k) => typeof rows[0][k] !== 'object' || rows[0][k] === null
  );
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
