'use client';
import { useState } from 'react';
import { useAuditLogs } from '@/hooks/useApi';
import { Shield, Search } from 'lucide-react';
import { format } from 'date-fns';

const ACTION_COLORS: Record<string,string> = { CREATE: '#16A34A', UPDATE: '#2563EB', DELETE: '#DC2626', APPROVE: '#7C3AED', REJECT: '#C2410C', LOGIN: '#0891B2' };

export default function AdminAuditLogsPage() {
  const [entity, setEntity] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAuditLogs({ entity: entity || undefined, page });
  const logs = data?.data ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Audit Logs</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Track all platform actions, approvals, and changes</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
          <input value={entity} onChange={e => { setEntity(e.target.value); setPage(1); }}
            placeholder="Filter by entity (e.g. Manufacturer)..." className="inp pl-11" />
        </div>
      </div>

      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr>{['Time', 'User', 'Action', 'Entity', 'Entity ID', 'Details'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {isLoading ? Array(5).fill(0).map((_,i) => <tr key={i}>{Array(6).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-24" /></td>)}</tr>)
              : logs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12" style={{ color: '#9AA3B5' }}>
                  <Shield className="w-8 h-8 mx-auto mb-2 opacity-30" />No audit logs found
                </td></tr>
              ) : logs.map((l: any) => (
                <tr key={l.id}>
                  <td className="text-xs whitespace-nowrap" style={{ color: '#9AA3B5' }}>{format(new Date(l.createdAt), 'MMM d, HH:mm')}</td>
                  <td>
                    <p className="text-sm font-semibold" style={{ color: '#0B1D3A' }}>{l.user?.name || 'System'}</p>
                    <p className="text-xs" style={{ color: '#9AA3B5' }}>{l.user?.role}</p>
                  </td>
                  <td>
                    <span className="text-xs font-bold px-2 py-1 rounded-full"
                      style={{ background: `${ACTION_COLORS[l.action] || '#9AA3B5'}15`, color: ACTION_COLORS[l.action] || '#9AA3B5', border: `1px solid ${ACTION_COLORS[l.action] || '#9AA3B5'}30` }}>
                      {l.action}
                    </span>
                  </td>
                  <td><span className="tag">{l.entity}</span></td>
                  <td className="text-xs font-mono" style={{ color: '#9AA3B5' }}>{l.entityId?.slice(-8) || '—'}</td>
                  <td className="text-xs max-w-[200px] truncate" style={{ color: '#5A6680' }}>
                    {l.newValue ? JSON.stringify(l.newValue).slice(0, 60) + '...' : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid #EEF1F6' }}>
            <p className="text-xs" style={{ color: '#9AA3B5' }}>Page {page} of {data.totalPages} · {data.total} total</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm">← Prev</button>
              <button onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages} className="btn btn-ghost btn-sm">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
