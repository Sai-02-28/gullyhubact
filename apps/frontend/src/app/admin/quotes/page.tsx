'use client';
import { useState } from 'react';
import { useQuotes, useEnquiries } from '@/hooks/useApi';
import { BarChart2, Star, MapPin } from 'lucide-react';
import { format } from 'date-fns';

const BDG: Record<string,string> = { PENDING: 'badge-new', ACCEPTED: 'badge-approved', REJECTED: 'badge-rejected', EXPIRED: 'badge-closed' };

export default function AdminQuotesPage() {
  const [enquiryId, setEnquiryId] = useState('');
  const { data: quotes = [], isLoading } = useQuotes({ enquiryId: enquiryId || undefined });
  const { data: enqData } = useEnquiries({ limit: 100 });
  const enqs = enqData?.data ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Quote Management</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>View and audit all quotes from manufacturers</p>
      </div>

      <div className="flex gap-3">
        <select value={enquiryId} onChange={e => setEnquiryId(e.target.value)} className="inp w-72">
          <option value="">All Enquiries</option>
          {(enqs as any[]).map((e: any) => <option key={e.id} value={e.id}>{e.enquiryNumber} — {e.requirement?.slice(0,40)}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Quotes', value: (quotes as any[]).length, color: '#0B1D3A' },
          { label: 'Accepted', value: (quotes as any[]).filter((q:any) => q.status==='ACCEPTED').length, color: '#16A34A' },
          { label: 'Pending', value: (quotes as any[]).filter((q:any) => q.status==='PENDING').length, color: '#F5A623' },
        ].map(s => (
          <div key={s.label} className="admin-stat">
            <p className="text-xs font-semibold uppercase" style={{ color: '#9AA3B5' }}>{s.label}</p>
            <p className="text-2xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr>{['Enquiry', 'Manufacturer', 'Location', 'Amount', 'Delivery', 'Valid Until', 'Status', 'Submitted'].map(h => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {isLoading ? Array(4).fill(0).map((_,i) => <tr key={i}>{Array(8).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-20" /></td>)}</tr>)
              : (quotes as any[]).length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12" style={{ color: '#9AA3B5' }}>
                  <BarChart2 className="w-8 h-8 mx-auto mb-2 opacity-30" />No quotes found
                </td></tr>
              ) : (quotes as any[]).map((q: any) => (
                <tr key={q.id}>
                  <td><p className="font-mono text-xs font-bold" style={{ color: '#F5A623' }}>{q.enquiry?.enquiryNumber}</p>
                    <p className="text-xs truncate max-w-[120px]" style={{ color: '#9AA3B5' }}>{q.enquiry?.requirement}</p></td>
                  <td>
                    <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{q.manufacturer?.companyName}</p>
                    <div className="flex items-center gap-1 text-xs" style={{ color: '#9AA3B5' }}>
                      <Star className="w-3 h-3 fill-current" style={{ color: '#F5A623' }} />{q.manufacturer?.rating?.toFixed(1) || '4.8'}
                    </div>
                  </td>
                  <td className="text-xs" style={{ color: '#9AA3B5' }}>
                    <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{q.manufacturer?.location}</div>
                  </td>
                  <td><p className="font-black text-base" style={{ color: '#0B1D3A' }}>₹{q.amount.toLocaleString('en-IN')}</p><p className="text-xs" style={{ color: '#9AA3B5' }}>{q.currency}</p></td>
                  <td className="text-sm">{q.deliveryDays ? `${q.deliveryDays} days` : '—'}</td>
                  <td className="text-xs" style={{ color: '#9AA3B5' }}>{q.validUntil ? format(new Date(q.validUntil), 'MMM d, yyyy') : '—'}</td>
                  <td><span className={`badge ${BDG[q.status] || 'badge-new'}`}>{q.status}</span></td>
                  <td className="text-xs" style={{ color: '#9AA3B5' }}>{format(new Date(q.createdAt), 'MMM d')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
