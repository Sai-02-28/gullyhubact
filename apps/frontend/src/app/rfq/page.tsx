'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCompleteEnquiry, useCreateDraftEnquiry, useAllCategories, useEnquiry } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';

function RFQForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { data: cats = [] } = useAllCategories();

  const draftId = searchParams.get('id');
  const fromHero = searchParams.get('from') === 'hero';

  // Fetch existing draft to pre-fill
  const { data: draft } = useEnquiry(draftId ?? '');
  const completeEnq = useCompleteEnquiry();
  const createDraft = useCreateDraftEnquiry();

  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    buyerName: '', buyerEmail: '', buyerCompany: '', phone: '',
    requirement: '', categoryId: '', quantity: '',
    budgetMin: '', budgetMax: '', location: '',
    description: '', targetDeliveryDate: '',
  });

  // Pre-fill from draft when data loads
  useEffect(() => {
    if (draft) {
      setForm(f => ({
        ...f,
        buyerName: draft.buyerName ?? f.buyerName,
        buyerEmail: draft.buyerEmail ?? f.buyerEmail,
        buyerCompany: draft.buyerCompany ?? f.buyerCompany,
        phone: draft.phone ?? f.phone,
        requirement: draft.requirement ?? f.requirement,
        categoryId: draft.categoryId ?? f.categoryId,
        quantity: draft.quantity ?? f.quantity,
        location: draft.location ?? f.location,
      }));
    }
  }, [draft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.requirement || !form.categoryId || !form.quantity || !form.buyerName || !form.buyerEmail) {
      toast('Please fill all required fields', 'warning'); return;
    }
    try {
      if (draftId) {
        // STEP 2: Update existing draft → complete
        await completeEnq.mutateAsync({ id: draftId, data: { ...form, budgetMin: form.budgetMin ? +form.budgetMin : undefined, budgetMax: form.budgetMax ? +form.budgetMax : undefined } });
      } else {
        // No draft: create draft then complete in one shot
        const result = await createDraft.mutateAsync({ requirement: form.requirement, categoryId: form.categoryId, quantity: form.quantity, location: form.location, phone: form.phone, buyerName: form.buyerName, buyerEmail: form.buyerEmail, buyerCompany: form.buyerCompany });
        await completeEnq.mutateAsync({ id: result.id, data: { ...form, budgetMin: form.budgetMin ? +form.budgetMin : undefined, budgetMax: form.budgetMax ? +form.budgetMax : undefined } });
      }
      setDone(true);
      toast('🎉 Your RFQ has been submitted! Manufacturers will be notified.', 'success');
    } catch { toast('Failed to submit. Please try again.', 'error'); }
  };

  const loading = completeEnq.isPending || createDraft.isPending;

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      <div style={{ background: '#0B1D3A', padding: '48px 0 32px' }}>
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm mb-4 font-semibold transition-colors hover:text-orange-400" style={{ color: 'rgba(255,255,255,.6)' }}>
            <ArrowLeft className="w-4 h-4" />Back to Home
          </Link>
          <h1 className="text-3xl font-black text-white mb-2">Post Your Requirement</h1>
          <p style={{ color: 'rgba(255,255,255,.6)' }}>
            {draftId && fromHero ? '✅ Basic details saved! Complete your RFQ for better manufacturer matches.' : 'Get matched with verified manufacturers in 24 hours — completely free'}
          </p>
        </div>
      </div>

      <div className="container py-10">
        <div className="max-w-2xl mx-auto">
          {draftId && fromHero && (
            <div className="flex items-center gap-3 p-4 rounded-xl mb-6" style={{ background: '#EDFAF4', border: '1px solid #86EFAC' }}>
              <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-green-700">Your basic details are pre-filled!</p>
                <p className="text-xs text-green-600">Just add the remaining details and submit to get matched with manufacturers.</p>
              </div>
            </div>
          )}

          {done ? (
            <div className="bg-white rounded-2xl p-12 text-center" style={{ border: '1px solid #EEF1F6', boxShadow: '0 8px 32px rgba(11,29,58,.1)' }}>
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: '#EDFAF4' }}>
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-black mb-3" style={{ color: '#0B1D3A' }}>RFQ Submitted Successfully!</h2>
              <p className="mb-6" style={{ color: '#9AA3B5' }}>Your requirement has been sent to matched manufacturers. You'll receive quotes within 24 hours.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => { setDone(false); setForm({ buyerName:'',buyerEmail:'',buyerCompany:'',phone:'',requirement:'',categoryId:'',quantity:'',budgetMin:'',budgetMax:'',location:'',description:'',targetDeliveryDate:'' }); router.push('/rfq'); }} className="btn btn-outline-navy">Post Another RFQ</button>
                <Link href="/" className="btn btn-primary">Back to Home</Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid #EEF1F6', boxShadow: '0 8px 32px rgba(11,29,58,.08)' }}>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl lbl-req">Your Name</label><input value={form.buyerName} onChange={e => setForm(f => ({ ...f, buyerName: e.target.value }))} className="inp" placeholder="Full name" required /></div>
                  <div><label className="lbl lbl-req">Email Address</label><input type="email" value={form.buyerEmail} onChange={e => setForm(f => ({ ...f, buyerEmail: e.target.value }))} className="inp" placeholder="your@email.com" required /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl">Company Name</label><input value={form.buyerCompany} onChange={e => setForm(f => ({ ...f, buyerCompany: e.target.value }))} className="inp" placeholder="Your company" /></div>
                  <div><label className="lbl">Phone Number</label><input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="inp" placeholder="+91 98765 43210" /></div>
                </div>
                <div><label className="lbl lbl-req">Product / Service Required</label><input value={form.requirement} onChange={e => setForm(f => ({ ...f, requirement: e.target.value }))} className="inp" placeholder="e.g., CNC Machined Aluminium Parts" required /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl lbl-req">Category</label>
                    <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="inp" required>
                      <option value="">Select Category</option>
                      {(cats as any[]).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div><label className="lbl lbl-req">Quantity Required</label><input value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} className="inp" placeholder="e.g., 5000 units" required /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl">Budget Min (₹)</label><input type="number" value={form.budgetMin} onChange={e => setForm(f => ({ ...f, budgetMin: e.target.value }))} className="inp" placeholder="500000" /></div>
                  <div><label className="lbl">Budget Max (₹)</label><input type="number" value={form.budgetMax} onChange={e => setForm(f => ({ ...f, budgetMax: e.target.value }))} className="inp" placeholder="1000000" /></div>
                </div>
                <div><label className="lbl">Location / Delivery City</label><input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="inp" placeholder="City, State" /></div>
                <div><label className="lbl">Target Delivery Date</label><input type="date" value={form.targetDeliveryDate} onChange={e => setForm(f => ({ ...f, targetDeliveryDate: e.target.value }))} className="inp" /></div>
                <div><label className="lbl">Detailed Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={4} placeholder="Add specifications, material requirements, tolerances, delivery timeline..." />
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
                  {loading ? 'Submitting your requirement...' : "Submit Requirement — It's Free!"}
                </button>
                <p className="text-xs text-center" style={{ color: '#9AA3B5' }}>🔒 Your data is secure. We never share your information without consent.</p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RFQPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 rounded-full animate-spin" style={{ border: '3px solid #EEF1F6', borderTopColor: '#F5A623' }} /></div>}><RFQForm /></Suspense>;
}
