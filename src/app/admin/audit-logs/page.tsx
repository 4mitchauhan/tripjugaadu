'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { History, Lock } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import { listEntitiesApi } from '@/lib/admin/adminClientApi';
import { AdminAuditLog } from '@/lib/admin/types';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminAuditLog[]>('audit-logs');
    if (res.ok && res.data) setLogs(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const columns: AdminColumn<AdminAuditLog>[] = [
    {
      key: 'timestamp',
      label: 'Timestamp',
      sortValue: (l) => l.timestamp,
      render: (l) => (
        <span className="font-mono text-[11px] text-[#94A3B8] whitespace-nowrap">
          {l.timestamp.slice(0, 19).replace('T', ' ')}
        </span>
      ),
    },
    {
      key: 'actor',
      label: 'Admin Actor',
      render: (l) => (
        <div>
          <span className="font-semibold text-white block">{l.actor}</span>
          <span className="text-[10px] text-[#38BDF8] font-bold uppercase tracking-wider">
            {l.actorRole}
          </span>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action & Entity',
      render: (l) => (
        <div>
          <span className="font-mono text-xs text-white block">{l.action}</span>
          <span className="text-[11px] text-[#94A3B8]">
            {l.entity} • ID: {l.entityId}
          </span>
        </div>
      ),
    },
    {
      key: 'diff',
      label: 'State Diff (Before -> After)',
      render: (l) => (
        <div className="max-w-md space-y-1 text-[11px]">
          {l.oldValue && (
            <div className="text-red-300/90 font-mono truncate" title={l.oldValue}>
              - {l.oldValue}
            </div>
          )}
          {l.newValue && (
            <div className="text-emerald-300 font-mono truncate" title={l.newValue}>
              + {l.newValue}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminShell
      title="Immutable Audit Logs"
      subtitle="Append-only record of pricing updates, refunds, approvals, RBAC edits, and system settings."
      resource="audit-logs"
    >
      <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center gap-3 text-xs text-[#CBD5E1]">
        <Lock size={16} className="text-[#38BDF8] shrink-0" />
        <span>
          Audit logs are write-once and protected by server policy (`PATCH` and `DELETE` disabled). Every admin write automatically records the before/after state diff.
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-[#94A3B8]">
          <History size={13} /> {logs.length} events
        </span>
      </div>

      <AdminDataTable
        rows={logs}
        columns={columns}
        searchPlaceholder="Filter logs by admin email, role, action, or entity..."
        exportFilename="tripjugaadu-audit-logs.csv"
        pageSize={15}
      />
    </AdminShell>
  );
}
