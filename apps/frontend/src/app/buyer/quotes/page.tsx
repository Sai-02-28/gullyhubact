'use client';
import { useState } from 'react';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useQuotes, useUpdateQuoteStatus, useEnquiries } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { BarChart2, Star, CheckCircle2, X, MapPin, Clock, Award, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function BuyerQuotesPage() {
  const { data: quotesData, isLoading, refetch } = useQuotes();
  const { data: enqData } = useEnquiries({ limit: 50 });
  const updateStatus = useUpdateQuoteStatus();
  const { toast } = useToast();
  const [filterEnquiry, setFilterEnquiry] = useState('');

  const quotes = (quotesData ?? []).filter((q: any) => !filterEnquiry || q.enquiryId === filterEnquiry);
  const enqs = enqData?.data ?? [];

  const handleAccept = async (id: string) => {
    try {
      await updateStatus.mutateAsync({ id, status: 'ACCEPTED' });
      toast('✅ Quote accepted! Manufacturer will be notified.', 'success');
      refetch();
    } catch { toast('Failed to accept quote', 'error'); }
  };

  const handleReject = async (id: string) => {
    try {
      await updateStatus.mutateAsync({ id, status: 'REJECTED' });
      toast('Quote rejected.', 'info');
      refetch();
    } catch { toast('Failed to reject quote', 'error'); }
  };

  return (
    <BuyerLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Quote Comparison</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Compare quotes from manufacturers and choose the best</p>
          </div>
          <select value={filterEnquiry} onChange={e => setFilterEnquiry(e.target.value)}
            className="inp w-52 text-sm">
            <option value="">All Enquiries</option>
            {enqs.map((e: any) => <option key={e.id} value={e.id}>{e.enquiryNumber} — {e.requirement?.slice(0, 30)}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(3).fill(0).map((_,i) => <div key={i} className="bg-white rounded-2xl p-5" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-32" /></div>)}
          </div>
        ) : quotes.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center" style={{ border: '1px solid #EEF1F6' }}>
            <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: '#9AA3B5' }} />
            <p className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>No quotes yet</p>
            <p className="text-sm mb-5" style={{ color: '#9AA3B5' }}>Post an RFQ and manufacturers will send you competitive quotes</p>
            <Link href="/rfq" className="btn btn-primary">Post an RFQ</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quotes.map((q: any) => (
              <div key={q.id} className="bg-white rounded-2xl p-5 flex flex-col"
                style={{ border: q.status === 'ACCEPTED' ? '2px solid #16A34A' : '1px solid #EEF1F6', boxShadow: '0 2px 8px rgba(11,29,58,.06)', position: 'relative', overflow: 'hidden' }}>
                {q.status === 'ACCEPTED' && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{ background: '#EDFAF4', color: '#16A34A', border: '1px solid #86EFAC' }}>
                    <CheckCircle2 className="w-3 h-3" />Accepted
                  </div>
                )}
                {q.status === 'REJECTED' && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{ background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                    <X className="w-3 h-3" />Rejected
                  </div>
                )}

                {/* Manufacturer */}
                <div className="mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black flex-shrink-0"
                      style={{ background: '#0B1D3A', color: '#F5A623', fontSize: '14px' }}>
                      {q.manufacturer?.companyName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{q.manufacturer?.companyName}</p>
                      <div className="flex items-center gap-1 text-xs" style={{ color: '#9AA3B5' }}>
                        <MapPin className="w-3 h-3" />{q.manufacturer?.location}
                      </div>
                      <div className="flex items-center gap-1 text-xs mt-0.5" style={{ color: '#F5A623' }}>
                        <Star className="w-3 h-3 fill-current" />{q.manufacturer?.rating?.toFixed(1) || '4.8'}
                        {q.manufacturer?.certifications?.length > 0 && (
                          <span className="ml-1 flex items-center gap-1" style={{ color: '#16A34A' }}><Award className="w-3 h-3" />GST Verified</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* For enquiry */}
                {q.enquiry && (
                  <p className="text-xs mb-3 px-2 py-1.5 rounded-lg" style={{ background: '#F8F9FC', color: '#5A6680' }}>
                    📋 {q.enquiry.requirement?.slice(0, 50)}{q.enquiry.requirement?.length > 50 ? '...' : ''}
                  </p>
                )}

                {/* Price */}
                <div className="py-4 my-3 text-center rounded-xl" style={{ background: 'linear-gradient(135deg,#FFF4DC,#FFFBF5)', border: '1px solid #FECD6A' }}>
                  <p className="text-3xl font-black" style={{ color: '#0B1D3A' }}>₹{q.amount.toLocaleString('en-IN')}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: '#9AA3B5' }}>{q.currency || 'INR'}</p>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4 text-sm">
                  {q.deliveryDays && (
                    <div className="flex items-center gap-2" style={{ color: '#5A6680' }}>
                      <Clock className="w-4 h-4" style={{ color: '#F5A623' }} />
                      {q.deliveryDays} days delivery
                    </div>
                  )}
                  {q.description && (
                    <p className="text-xs leading-relaxed" style={{ color: '#9AA3B5' }}>{q.description}</p>
                  )}
                  {q.validUntil && (
                    <p className="text-xs" style={{ color: '#9AA3B5' }}>Valid until {new Date(q.validUntil).toLocaleDateString('en-IN')}</p>
                  )}
                </div>

                {/* Actions */}
                {q.status === 'PENDING' && (
                  <div className="flex gap-2 mt-auto">
                    <button onClick={() => handleAccept(q.id)} disabled={updateStatus.isPending}
                      className="btn btn-success flex-1 btn-sm">
                      <CheckCircle2 className="w-3.5 h-3.5" />Accept
                    </button>
                    <button onClick={() => handleReject(q.id)} disabled={updateStatus.isPending}
                      className="btn btn-danger flex-1 btn-sm">
                      <X className="w-3.5 h-3.5" />Reject
                    </button>
                    <Link href="/buyer/messages" className="btn btn-ghost btn-sm">
                      <MessageSquare className="w-3.5 h-3.5" />Chat
                    </Link>
                  </div>
                )}
                {q.status === 'ACCEPTED' && (
                  <Link href="/buyer/messages" className="btn btn-navy w-full btn-sm mt-auto">
                    <MessageSquare className="w-3.5 h-3.5" />Message Supplier
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </BuyerLayout>
  );
}
