'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useTickets, useTicket, useUpdateTicketStatus, useRespondToTicket } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { MessageSquare, Clock, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

const BDG: Record<string,string> = { OPEN:'badge-new', IN_PROGRESS:'badge-inprogress', RESOLVED:'badge-approved', CLOSED:'badge-closed' };
const LBLS: Record<string,string> = { OPEN:'Open', IN_PROGRESS:'In Progress', RESOLVED:'Resolved', CLOSED:'Closed' };

function TicketDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { data: ticket, isLoading, refetch } = useTicket(id);
  const updateStatus = useUpdateTicketStatus();
  const respond = useRespondToTicket(id);
  const { toast } = useToast();
  const [message, setMessage] = useState('');

  const handleRespond = async () => {
    if (!message.trim()) return;
    try { await respond.mutateAsync(message); setMessage(''); toast('Reply sent!', 'success'); refetch(); }
    catch { toast('Failed to send reply', 'error'); }
  };

  const handleStatus = async (status: string) => {
    try { await updateStatus.mutateAsync({ id, status }); toast(`Status updated to ${LBLS[status]}`, 'success'); refetch(); }
    catch { toast('Failed to update status', 'error'); }
  };

  if (isLoading) return <div className="admin-card"><div className="shim h-40" /></div>;

  return (
    <div className="space-y-5">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-orange-500 transition-colors" style={{ color: '#9AA3B5' }}>
        <ArrowLeft className="w-4 h-4" />Back to Tickets
      </button>

      <div className="admin-card">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-black font-mono" style={{ color: '#F5A623' }}>{ticket?.ticketNumber}</span>
              <span className={`badge ${BDG[ticket?.status] || 'badge-new'}`}>{LBLS[ticket?.status] ?? ticket?.status}</span>
              <span className="tag">{ticket?.category}</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                style={{ background: ticket?.priority === 'URGENT' ? '#FEF2F2' : '#F8F9FC', color: ticket?.priority === 'URGENT' ? '#DC2626' : '#9AA3B5', border: '1px solid', borderColor: ticket?.priority === 'URGENT' ? '#FECACA' : '#EEF1F6' }}>
                {ticket?.priority}
              </span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: '#0B1D3A' }}>{ticket?.subject}</h2>
            <p className="text-sm mt-0.5" style={{ color: '#9AA3B5' }}>
              By {ticket?.user?.name} ({ticket?.user?.email}) · {ticket?.createdAt && format(new Date(ticket.createdAt), 'MMM d, yyyy h:mm a')}
            </p>
          </div>
          <select value={ticket?.status} onChange={e => handleStatus(e.target.value)} className="inp w-40 text-sm">
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <div className="p-4 rounded-xl mb-5" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
          <p className="text-sm leading-relaxed" style={{ color: '#5A6680' }}>{ticket?.description}</p>
        </div>

        <div className="space-y-3 mb-5">
          {(ticket?.responses ?? []).map((r: any) => (
            <div key={r.id} className={`flex ${r.isAdmin ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-lg">
                <p className="text-xs font-semibold mb-1" style={{ color: '#9AA3B5' }}>
                  {r.isAdmin ? '🛡️ Admin Response' : `👤 ${r.author?.name}`} · {format(new Date(r.createdAt), 'MMM d, h:mm a')}
                </p>
                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                  style={{ background: r.isAdmin ? '#FFF4DC' : '#F8F9FC', color: '#0B1D3A', border: `1px solid ${r.isAdmin ? '#FECD6A' : '#EEF1F6'}` }}>
                  {r.message}
                </div>
              </div>
            </div>
          ))}
        </div>

        {ticket?.status !== 'CLOSED' && (
          <div>
            <label className="lbl mb-2">Reply to Ticket</label>
            <div className="flex gap-3">
              <textarea value={message} onChange={e => setMessage(e.target.value)} className="inp inp-area flex-1" rows={3}
                placeholder="Type your response..." />
              <button onClick={handleRespond} disabled={!message.trim() || respond.isPending}
                className="btn btn-primary flex-shrink-0 self-end">
                <Send className="w-4 h-4" />Send Reply
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminTicketsPage() {
  const { data: tickets = [], isLoading } = useTickets();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  if (selectedId) return <TicketDetail id={selectedId} onBack={() => setSelectedId(null)} />;

  const filtered = (tickets as any[]).filter((t: any) => !statusFilter || t.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Support Tickets</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage and respond to buyer support tickets</p>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="inp w-40 text-sm">
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Open', value: (tickets as any[]).filter((t:any) => t.status==='OPEN').length, color: '#2563EB', bg: '#EFF6FF' },
          { label: 'In Progress', value: (tickets as any[]).filter((t:any) => t.status==='IN_PROGRESS').length, color: '#C2410C', bg: '#FFF7ED' },
          { label: 'Resolved', value: (tickets as any[]).filter((t:any) => t.status==='RESOLVED').length, color: '#16A34A', bg: '#EDFAF4' },
          { label: 'Total', value: (tickets as any[]).length, color: '#0B1D3A', bg: '#E8EDF4' },
        ].map(s => (
          <div key={s.label} className="admin-stat">
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9AA3B5' }}>{s.label}</p>
            <p className="text-2xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr>{['Ticket #', 'Subject', 'Buyer', 'Category', 'Priority', 'Status', 'Date', 'Action'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {isLoading ? Array(4).fill(0).map((_,i) => <tr key={i}>{Array(8).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-20" /></td>)}</tr>)
              : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12" style={{ color: '#9AA3B5' }}>
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />No tickets found
                </td></tr>
              ) : filtered.map((t: any) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs font-bold" style={{ color: '#F5A623' }}>{t.ticketNumber}</td>
                  <td><p className="text-sm font-bold max-w-[180px] truncate" style={{ color: '#0B1D3A' }}>{t.subject}</p></td>
                  <td className="text-sm">{t.user?.name}</td>
                  <td><span className="tag">{t.category}</span></td>
                  <td>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: t.priority === 'URGENT' ? '#FEF2F2' : t.priority === 'HIGH' ? '#FFF7ED' : '#F8F9FC', color: t.priority === 'URGENT' ? '#DC2626' : t.priority === 'HIGH' ? '#C2410C' : '#9AA3B5', border: '1px solid', borderColor: t.priority === 'URGENT' ? '#FECACA' : '#EEF1F6' }}>
                      {t.priority}
                    </span>
                  </td>
                  <td><span className={`badge ${BDG[t.status] || 'badge-new'}`}>{LBLS[t.status]}</span></td>
                  <td className="text-xs" style={{ color: '#9AA3B5' }}>{format(new Date(t.createdAt), 'MMM d')}</td>
                  <td>
                    <button onClick={() => setSelectedId(t.id)} className="btn btn-ghost btn-sm flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
