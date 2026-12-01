'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminColumn, AdminDataTable } from '@/components/admin/AdminDataTable';
import {
  AdminSlideOver,
  AdminStatusBadge,
  AdminToastBanner,
} from '@/components/admin/AdminPrimitives';
import { createEntityApi, listEntitiesApi, patchEntityApi } from '@/lib/admin/adminClientApi';
import { AdminStaffUser } from '@/lib/admin/types';
import { AdminRole } from '@/lib/auth/types';

const ADMIN_ROLES: AdminRole[] = [
  'SUPER_ADMIN',
  'OPERATIONS_ADMIN',
  'CONTENT_ADMIN',
  'FINANCE_ADMIN',
  'SUPPORT_ADMIN',
];

const ROLE_SUMMARIES: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Full platform control: RBAC, Settings, Audit Logs, Finance, CMS & Operations.',
  OPERATIONS_ADMIN: 'Bookings, Enquiries, Providers KYC, Customers, Support & Operations.',
  CONTENT_ADMIN: 'Destinations, Activities, Hotels, Packages, Trip Builder, Reviews, CMS & Media.',
  FINANCE_ADMIN: 'Payments, Gateway Transactions, Commission/GST Rules, Provider Payouts & Refunds.',
  SUPPORT_ADMIN: 'Support Tickets, Bookings Help, Enquiries, Customers & Notifications.',
};

export default function AdminUsersPage() {
  const [rows, setRows] = useState<AdminStaffUser[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    adminRole: 'OPERATIONS_ADMIN' as AdminRole,
    active: true,
    mfaEnabled: true,
  });
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await listEntitiesApi<AdminStaffUser[]>('admin-users');
    if (res.ok && res.data) setRows(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStaff = async (u: AdminStaffUser, updates: Partial<AdminStaffUser>, msg: string) => {
    const res = await patchEntityApi<AdminStaffUser>('admin-users', { id: u.id, ...updates });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Only Super Admin can change RBAC roles.' });
      return;
    }
    setToast({ type: 'success', text: msg });
    load();
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createEntityApi<AdminStaffUser>('admin-users', {
      ...form,
      lastActiveAt: new Date().toISOString(),
    });
    if (!res.ok) {
      setToast({ type: 'error', text: res.message || 'Only Super Admin can invite staff.' });
      return;
    }
    setToast({ type: 'success', text: `Staff account ${form.email} added.` });
    setDrawerOpen(false);
    setForm({ ...form, fullName: '', email: '' });
    load();
  };

  const columns: AdminColumn<AdminStaffUser>[] = [
    {
      key: 'staff',
      label: 'Staff Member',
      sortValue: (u) => u.fullName,
      render: (u) => (
        <div>
          <span className="font-semibold text-white block">{u.fullName}</span>
          <span className="text-[11px] text-[#94A3B8]">{u.email}</span>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Assigned RBAC Role',
      render: (u) => (
        <select
          value={u.adminRole}
          onChange={(e) =>
            updateStaff(
              u,
              { adminRole: e.target.value as AdminRole },
              `${u.fullName} role switched to ${e.target.value}.`
            )
          }
          className="px-2.5 py-1.5 rounded-lg bg-[#041024] border border-white/15 text-[11px] font-semibold text-[#38BDF8]"
        >
          {ADMIN_ROLES.map((r) => (
            <option key={r} value={r} className="bg-[#041024]">
              {r}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'mfa',
      label: 'Security',
      render: (u) => (
        <label className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1] cursor-pointer">
          <input
            type="checkbox"
            checked={u.mfaEnabled}
            onChange={(e) =>
              updateStaff(
                u,
                { mfaEnabled: e.target.checked },
                `MFA ${e.target.checked ? 'required' : 'relaxed'} for ${u.fullName}.`
              )
            }
            className="accent-[#00AEEF]"
          />
          MFA Active
        </label>
      ),
    },
    {
      key: 'status',
      label: 'Account',
      render: (u) => <AdminStatusBadge status={u.active ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      label: 'Access',
      render: (u) => (
        <button
          type="button"
          onClick={() =>
            updateStaff(
              u,
              { active: !u.active },
              `${u.fullName} access ${!u.active ? 'enabled' : 'suspended'}.`
            )
          }
          className="px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/5 text-[11px] font-semibold text-white hover:border-[#00AEEF]/50"
        >
          {u.active ? 'Suspend' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <AdminShell
      title="Admin Users & RBAC Permissions"
      subtitle="Role-based access control enforced on every server API route and navigation capability."
      resource="admin-users"
      actions={
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#33c1f3] text-[#010611] text-xs font-bold"
        >
          <UserPlus size={14} />
          Add Admin Staff
        </button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 mb-5">
        {ADMIN_ROLES.map((r) => (
          <div key={r} className="p-3.5 rounded-2xl border border-white/10 bg-white/[0.03]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] flex items-center gap-1">
              <ShieldCheck size={12} /> {r}
            </p>
            <p className="text-[11px] text-[#94A3B8] mt-1.5 leading-relaxed">{ROLE_SUMMARIES[r]}</p>
          </div>
        ))}
      </div>

      <AdminDataTable
        rows={rows}
        columns={columns}
        searchPlaceholder="Search staff by name, email, or role..."
        statusOptions={['ACTIVE', 'INACTIVE']}
        getStatus={(u) => (u.active ? 'ACTIVE' : 'INACTIVE')}
        exportFilename="tripjugaadu-admin-staff.csv"
      />

      <AdminSlideOver
        open={drawerOpen}
        title="Provision Admin Staff Account"
        subtitle="Only Super Admins can provision or alter RBAC privileges."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <input
            required
            placeholder="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <input
            type="email"
            required
            placeholder="Staff Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white"
          />
          <select
            value={form.adminRole}
            onChange={(e) => setForm({ ...form, adminRole: e.target.value as AdminRole })}
            className="w-full px-3 py-2 rounded-xl bg-[#041024] border border-white/15 text-xs text-white"
          >
            {ADMIN_ROLES.map((r) => (
              <option key={r} value={r} className="bg-[#041024]">
                {r}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#00AEEF] text-[#010611] text-xs font-bold"
          >
            Create Staff Member
          </button>
        </form>
      </AdminSlideOver>

      <AdminToastBanner toast={toast} onClose={() => setToast(null)} />
    </AdminShell>
  );
}
