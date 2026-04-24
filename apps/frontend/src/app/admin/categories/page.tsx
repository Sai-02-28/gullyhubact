'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, ArrowRight, Building2, AlertCircle, ChevronDown } from 'lucide-react';
import {
  useIndustries, useCreateIndustry, useUpdateIndustry, useDeleteIndustry,
  useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory,
  useCapabilities, useCreateCapability, useUpdateCapability, useDeleteCapability,
} from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';

function Stepper({ step }: { step: number }) {
  const steps = [{ n:1, label:'Industry' },{ n:2, label:'Categories' },{ n:3, label:'Capabilities' }];
  return (
    <div className="flex items-center mb-8">
      {steps.map((s, i) => (
        <div key={s.n} className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`step-circ ${step===s.n?'active':step>s.n?'done':''}`}>{step>s.n?'✓':s.n}</div>
            <div className="mt-2 text-center">
              <p className="text-xs" style={{ color: '#9AA3B5' }}>Step {s.n}</p>
              <p className={`text-xs font-bold ${step===s.n?'text-orange-500':'text-gray-400'}`}>{s.label}</p>
            </div>
          </div>
          {i<2 && <div className={`step-ln ${step>s.n?'done':''}`} />}
        </div>
      ))}
    </div>
  );
}

// ── STEP 1 ───────────────────────────────────────────────────────────────────
function Step1({ onNext, selected, setSelected }: any) {
  const { data: industries = [], isLoading } = useIndustries();
  const createInd = useCreateIndustry();
  const updateInd = useUpdateIndustry();
  const deleteInd = useDeleteIndustry();
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState('');
  const [editId, setEditId] = useState<string|null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = async () => {
    if (!addName.trim()) { toast('Industry name is required', 'warning'); return; }
    try { await createInd.mutateAsync(addName.trim()); toast(`Industry "${addName}" added!`, 'success'); setAddName(''); setShowAdd(false); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to add', 'error'); }
  };
  const handleUpdate = async () => {
    if (!editName.trim()||!editId) return;
    try { await updateInd.mutateAsync({ id: editId, name: editName.trim() }); toast('Updated!', 'success'); setEditId(null); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to update', 'error'); }
  };
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? All categories and capabilities under it will also be deleted.`)) return;
    try { await deleteInd.mutateAsync(id); if (selected?.id===id) setSelected(null); toast('Industry deleted', 'info'); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to delete', 'error'); }
  };
  const handleNext = () => {
    if (!selected) { toast('⚠️ Please choose an industry first to proceed', 'warning'); return; }
    onNext();
  };

  return (
    <div className="admin-card">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Manage Industry (Step 1)</h2>
          <p className="text-xs mt-1" style={{ color: '#9AA3B5' }}>Select an industry to proceed to categories</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary btn-sm"><Plus className="w-3.5 h-3.5" />Add Industry</button>
      </div>

      {showAdd && (
        <div className="mb-4 p-4 rounded-xl" style={{ background: '#FFF4DC', border: '1px solid #FECD6A' }}>
          <label className="lbl">New Industry Name</label>
          <div className="flex gap-2">
            <input value={addName} onChange={e => setAddName(e.target.value)} className="inp flex-1" placeholder="e.g. Pharmaceutical & Healthcare"
              onKeyDown={e => e.key==='Enter' && handleAdd()} autoFocus />
            <button onClick={handleAdd} disabled={createInd.isPending} className="btn btn-success"><Check className="w-4 h-4" />Add</button>
            <button onClick={() => { setShowAdd(false); setAddName(''); }} className="btn btn-ghost">Cancel</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl overflow-hidden mb-5" style={{ border: '1px solid #EEF1F6' }}>
        <div className="grid grid-cols-[50px_1fr_100px]" style={{ background: '#F8F9FC', borderBottom: '1px solid #EEF1F6' }}>
          <div className="px-4 py-2.5 text-xs font-bold uppercase" style={{ color: '#9AA3B5' }}>Sl.no</div>
          <div className="px-4 py-2.5 text-xs font-bold uppercase" style={{ color: '#9AA3B5' }}>Industry Name</div>
          <div className="px-4 py-2.5 text-xs font-bold uppercase" style={{ color: '#9AA3B5' }}>Actions</div>
        </div>
        {isLoading ? Array(4).fill(0).map((_,i) => (
          <div key={i} className="grid grid-cols-[50px_1fr_100px] p-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
            <div className="shim h-4 w-8" /><div className="shim h-4 w-48" /><div className="shim h-4 w-16" />
          </div>
        )) : (industries as any[]).map((ind:any, idx:number) => (
          <div key={ind.id}
            onClick={() => { if (editId !== ind.id) setSelected(selected?.id===ind.id ? null : ind); }}
            className={`grid grid-cols-[50px_1fr_100px] items-center cursor-pointer transition-all`}
            style={{ background: selected?.id===ind.id ? '#FFF4DC' : undefined, borderBottom: '1px solid #EEF1F6',
              borderLeft: selected?.id===ind.id ? '3px solid #F5A623' : '3px solid transparent' }}>
            <div className="px-4 py-3 text-sm font-bold" style={{ color: '#9AA3B5' }}>#{idx+1}</div>
            <div className="px-4 py-3 flex items-center gap-2">
              <Building2 className="w-4 h-4 flex-shrink-0" style={{ color: selected?.id===ind.id ? '#F5A623' : '#9AA3B5' }} />
              {editId===ind.id ? (
                <input value={editName} onChange={e => setEditName(e.target.value)} className="inp flex-1 py-1"
                  onClick={e => e.stopPropagation()} onKeyDown={e => { if(e.key==='Enter') handleUpdate(); if(e.key==='Escape') setEditId(null); }} autoFocus />
              ) : (
                <span className="text-sm font-semibold" style={{ color: '#0B1D3A' }}>{ind.name}</span>
              )}
            </div>
            <div className="px-4 py-3 flex items-center gap-1" onClick={e => e.stopPropagation()}>
              {editId===ind.id ? (
                <>
                  <button onClick={handleUpdate} disabled={updateInd.isPending} className="btn btn-success btn-sm p-1.5"><Check className="w-3.5 h-3.5" /></button>
                  <button onClick={() => setEditId(null)} className="btn btn-ghost btn-sm p-1.5">✕</button>
                </>
              ) : (
                <>
                  <button onClick={() => { setEditId(ind.id); setEditName(ind.name); }} className="btn btn-ghost btn-sm p-1.5"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(ind.id, ind.name)} className="btn btn-ghost btn-sm p-1.5" style={{ color: '#DC2626' }}><Trash2 className="w-3.5 h-3.5" /></button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {selected ? (
        <div className="flex items-center justify-between p-4 rounded-xl mb-4"
          style={{ background: '#EDFAF4', border: '1px solid #86EFAC' }}>
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 text-green-600" />
            <span className="text-sm font-bold text-green-700">Selected: <strong>{selected.name}</strong></span>
          </div>
          <button onClick={handleNext} className="btn btn-primary btn-sm">
            Next: Categories <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm" style={{ color: '#9AA3B5' }}>
            <AlertCircle className="w-4 h-4" />
            Click an industry above to select it
          </div>
          <button onClick={handleNext} className="btn btn-navy btn-sm">Next <ArrowRight className="w-4 h-4" /></button>
        </div>
      )}
    </div>
  );
}

// ── STEP 2 ───────────────────────────────────────────────────────────────────
function Step2({ selectedIndustry, onNext, onBack }: any) {
  const { data: allIndustries = [] } = useIndustries();
  // Only fetch categories for the selected industry
  const { data: categories = [], isLoading } = useCategories(selectedIndustry?.id);
  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();
  const deleteCat = useDeleteCategory();
  const { toast } = useToast();
  const [newName, setNewName] = useState('');
  const [parentId, setParentId] = useState('');
  const [editId, setEditId] = useState<string|null>(null);
  const [editName, setEditName] = useState('');
  const [editIndId, setEditIndId] = useState('');

  // Parent options = top-level categories under selected industry
  const parentOptions = (categories as any[]).filter((c:any) => !c.parentId);

  const handleAdd = async () => {
    if (!newName.trim()) { toast('Category name is required', 'warning'); return; }
    if (!selectedIndustry?.id) { toast('No industry selected', 'warning'); return; }
    try {
      await createCat.mutateAsync({ name: newName.trim(), industryId: selectedIndustry.id, parentId: parentId||undefined });
      toast(`Category "${newName}" added!`, 'success'); setNewName(''); setParentId('');
    } catch (e:any) { toast(e?.response?.data?.message??'Failed to add', 'error'); }
  };

  const handleUpdate = async () => {
    if (!editId) return;
    try { await updateCat.mutateAsync({ id: editId, data: { name: editName, industryId: editIndId } }); toast('Category updated!', 'success'); setEditId(null); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to update', 'error'); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try { await deleteCat.mutateAsync(id); toast('Category deleted', 'info'); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to delete', 'error'); }
  };

  const handleNext = () => {
    if ((categories as any[]).length === 0) { toast('⚠️ Please add at least one category before proceeding', 'warning'); return; }
    onNext();
  };

  return (
    <div className="admin-card space-y-5">
      <div>
        <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Manage Categories (Step 2)</h2>
        <p className="text-xs mt-1" style={{ color: '#9AA3B5' }}>Industry: <span className="font-bold" style={{ color: '#F5A623' }}>{selectedIndustry?.name}</span></p>
      </div>

      {/* Add row */}
      <div className="p-4 rounded-xl space-y-3" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: '#9AA3B5' }}>Add New Category</p>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="lbl">Category Name</label>
            <input value={newName} onChange={e => setNewName(e.target.value)} className="inp" placeholder="e.g. CNC Machining"
              onKeyDown={e => e.key==='Enter' && handleAdd()} />
          </div>
          <div className="flex-1">
            <label className="lbl">Parent Category (optional)</label>
            <select value={parentId} onChange={e => setParentId(e.target.value)} className="inp">
              <option value="">— No parent (top-level) —</option>
              {parentOptions.map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={handleAdd} disabled={createCat.isPending} className="btn btn-primary">
              <Plus className="w-4 h-4" />Add
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
        <table className="tbl">
          <thead><tr><th>Category Name</th><th>Parent Category</th><th>Industry</th><th>Actions</th></tr></thead>
          <tbody>
            {isLoading ? Array(3).fill(0).map((_,i) => <tr key={i}>{Array(4).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-24" /></td>)}</tr>)
             : (categories as any[]).length===0
             ? <tr><td colSpan={4} className="text-center py-8" style={{ color: '#9AA3B5' }}>No categories yet. Add one above.</td></tr>
             : (categories as any[]).map((cat:any) => (
              <tr key={cat.id}>
                {editId===cat.id ? (
                  <>
                    <td><input value={editName} onChange={e => setEditName(e.target.value)} className="inp text-sm py-1" style={{ width:'150px' }} autoFocus /></td>
                    <td><span className="tag">{cat.parent?.name??'—'}</span></td>
                    <td>
                      <select value={editIndId} onChange={e => setEditIndId(e.target.value)} className="inp text-sm py-1" style={{ width:'160px' }}>
                        {(allIndustries as any[]).map((i:any) => <option key={i.id} value={i.id}>{i.name}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={handleUpdate} disabled={updateCat.isPending} className="btn btn-success btn-sm">Save</button>
                        <button onClick={() => setEditId(null)} className="btn btn-ghost btn-sm">Cancel</button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="font-bold" style={{ color: '#0B1D3A' }}>{cat.name}</td>
                    <td>{cat.parent ? <span className="tag">{cat.parent.name}</span> : <span style={{ color: '#9AA3B5' }}>—</span>}</td>
                    <td className="text-xs" style={{ color: '#9AA3B5' }}>{cat.industry?.name}</td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => { setEditId(cat.id); setEditName(cat.name); setEditIndId(cat.industryId); }} className="btn btn-ghost btn-sm p-1.5"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDelete(cat.id, cat.name)} className="btn btn-ghost btn-sm p-1.5" style={{ color: '#DC2626' }}><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between pt-2">
        <button onClick={onBack} className="btn btn-ghost">← Back to Industry</button>
        <button onClick={handleNext} className="btn btn-primary">Next: Capabilities <ArrowRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

// ── STEP 3 ───────────────────────────────────────────────────────────────────
function Step3({ selectedIndustry, onBack }: any) {
  // Only fetch categories under the selected industry
  const { data: allCategories = [] } = useCategories(selectedIndustry?.id);
  const [filterCatId, setFilterCatId] = useState('');
  // Only fetch capabilities for the selected category (or none if no filter — default empty!)
  const { data: capabilities = [], isLoading } = useCapabilities(filterCatId || undefined);
  const createCap = useCreateCapability();
  const updateCap = useUpdateCapability();
  const deleteCap = useDeleteCapability();
  const { toast } = useToast();
  const [newName, setNewName] = useState('');
  const [newCatId, setNewCatId] = useState('');
  const [editId, setEditId] = useState<string|null>(null);
  const [editName, setEditName] = useState('');
  const [editCatId, setEditCatId] = useState('');

  // Filter capabilities to only show those whose category is under the selected industry
  const industryCapabilities = filterCatId
    ? (capabilities as any[])
    : []; // default: show nothing until a category is selected

  const handleAdd = async () => {
    if (!newName.trim()||!newCatId) { toast('Name and category are required', 'warning'); return; }
    try { await createCap.mutateAsync({ name: newName.trim(), categoryId: newCatId }); toast(`Capability "${newName}" added!`, 'success'); setNewName(''); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed', 'error'); }
  };
  const handleUpdate = async () => {
    if (!editId) return;
    try { await updateCap.mutateAsync({ id: editId, data: { name: editName, categoryId: editCatId } }); toast('Updated!', 'success'); setEditId(null); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed', 'error'); }
  };
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete capability "${name}"?`)) return;
    try { await deleteCap.mutateAsync(id); toast('Deleted', 'info'); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed', 'error'); }
  };

  return (
    <div className="admin-card space-y-5">
      <div>
        <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Manage Capabilities (Step 3)</h2>
        <p className="text-xs mt-1" style={{ color: '#9AA3B5' }}>Industry: <span className="font-bold" style={{ color: '#F5A623' }}>{selectedIndustry?.name}</span> · Select a category to view its capabilities</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="lbl">Filter by Category</label>
          <select value={filterCatId} onChange={e => setFilterCatId(e.target.value)} className="inp">
            <option value="">— Select a category to view capabilities —</option>
            {(allCategories as any[]).map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {/* Add capability */}
      <div className="p-4 rounded-xl space-y-3" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: '#9AA3B5' }}>Add New Capability</p>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="lbl">Capability Name</label>
            <input value={newName} onChange={e => setNewName(e.target.value)} className="inp" placeholder="e.g. 5-Axis Machining"
              onKeyDown={e => e.key==='Enter' && handleAdd()} />
          </div>
          <div className="flex-1">
            <label className="lbl lbl-req">Category</label>
            <select value={newCatId} onChange={e => setNewCatId(e.target.value)} className="inp">
              <option value="">Select category</option>
              {(allCategories as any[]).map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={handleAdd} disabled={createCap.isPending} className="btn btn-primary">
              <Plus className="w-4 h-4" />Add
            </button>
          </div>
        </div>
      </div>

      {/* Capabilities table — only shows when category is selected */}
      {!filterCatId ? (
        <div className="text-center py-12 rounded-xl" style={{ border: '2px dashed #EEF1F6' }}>
          <ChevronDown className="w-8 h-8 mx-auto mb-2 opacity-30" style={{ color: '#9AA3B5' }} />
          <p className="text-sm font-medium" style={{ color: '#9AA3B5' }}>Select a category above to view its capabilities</p>
          <p className="text-xs mt-1" style={{ color: '#D8DDE8' }}>Capabilities are organised under categories</p>
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #EEF1F6' }}>
          <table className="tbl">
            <thead><tr><th>Capability Name</th><th>Category</th><th>Industry</th><th>Actions</th></tr></thead>
            <tbody>
              {isLoading ? Array(3).fill(0).map((_,i) => <tr key={i}>{Array(4).fill(0).map((_,j) => <td key={j}><div className="shim h-4 w-24" /></td>)}</tr>)
               : industryCapabilities.length===0
               ? <tr><td colSpan={4} className="text-center py-8" style={{ color: '#9AA3B5' }}>No capabilities yet for this category. Add one above.</td></tr>
               : industryCapabilities.map((cap:any) => (
                <tr key={cap.id}>
                  {editId===cap.id ? (
                    <>
                      <td><input value={editName} onChange={e => setEditName(e.target.value)} className="inp text-sm py-1" style={{ width:'150px' }} autoFocus /></td>
                      <td>
                        <select value={editCatId} onChange={e => setEditCatId(e.target.value)} className="inp text-sm py-1" style={{ width:'160px' }}>
                          {(allCategories as any[]).map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </td>
                      <td className="text-xs" style={{ color: '#9AA3B5' }}>{cap.category?.industry?.name}</td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={handleUpdate} disabled={updateCap.isPending} className="btn btn-success btn-sm">Save</button>
                          <button onClick={() => setEditId(null)} className="btn btn-ghost btn-sm">Cancel</button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="font-bold" style={{ color: '#0B1D3A' }}>{cap.name}</td>
                      <td><span className="tag">{cap.category?.name}</span></td>
                      <td className="text-xs" style={{ color: '#9AA3B5' }}>{cap.category?.industry?.name}</td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => { setEditId(cap.id); setEditName(cap.name); setEditCatId(cap.categoryId); }} className="btn btn-ghost btn-sm p-1.5"><Pencil className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDelete(cap.id, cap.name)} className="btn btn-ghost btn-sm p-1.5" style={{ color: '#DC2626' }}><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filterCatId && industryCapabilities.length > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: '#EDFAF4', border: '1px solid #86EFAC' }}>
          <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-green-700">Wizard Complete!</p>
            <p className="text-xs text-green-600">{industryCapabilities.length} capabilities configured for this category.</p>
          </div>
        </div>
      )}

      <button onClick={onBack} className="btn btn-ghost">← Back to Categories</button>
    </div>
  );
}

export default function CategoriesPage() {
  const [step, setStep] = useState(1);
  const [selectedIndustry, setSelectedIndustry] = useState<any>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Categories</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage hierarchical category structure for manufacturers</p>
      </div>
      <Stepper step={step} />
      {step===1 && <Step1 selected={selectedIndustry} setSelected={setSelectedIndustry} onNext={() => setStep(2)} />}
      {step===2 && <Step2 selectedIndustry={selectedIndustry} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
      {step===3 && <Step3 selectedIndustry={selectedIndustry} onBack={() => setStep(2)} />}
    </div>
  );
}
