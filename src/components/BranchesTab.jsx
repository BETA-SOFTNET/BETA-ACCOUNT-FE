import React, { useEffect, useState } from 'react';

const EMPTY_FORM = {
  name: '',
  code: '',
  invoice_prefix: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  gstin: '',
  is_main_branch: false,
};

export default function BranchesTab({
  user,
  apiBaseUrl = import.meta.env.VITE_BRANCHES_API_BASE_URL
}) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const email = user?.email || '';

  const loadBranches = async () => {
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiBaseUrl}/public/branches?email=${encodeURIComponent(email)}`);
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to load branches');
      setBranches(json.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, [email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const url = editingId ? `${apiBaseUrl}/public/branches/${editingId}` : `${apiBaseUrl}/public/branches`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, email }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to save branch');
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadBranches();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (id) => {
    setError('');
    try {
      const res = await fetch(`${apiBaseUrl}/public/branches/${id}?email=${encodeURIComponent(email)}`);
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to load branch');
      const b = json.data;
      setEditingId(b.id);
      setForm({
        name: b.name || '',
        code: b.code || '',
        invoice_prefix: b.invoice_prefix || '',
        address: b.address || '',
        city: b.city || '',
        state: b.state || '',
        pincode: b.pincode || '',
        phone: b.phone || '',
        gstin: b.gstin || '',
        is_main_branch: Boolean(b.is_main_branch),
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      const res = await fetch(`${apiBaseUrl}/public/branches/${id}?email=${encodeURIComponent(email)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Failed to delete branch');
      await loadBranches();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="content-section">
      <h2>Branches</h2>
      <p className="card-desc">Create and manage branches for {email}.</p>
      {error && <div style={{ color: '#d93025', marginBottom: 12 }}>{error}</div>}

      <form onSubmit={handleSubmit} className="summary-card" style={{ padding: 16, marginBottom: 20, display: 'grid', gap: 10 }}>
        <h3>{editingId ? 'Edit Branch' : 'Create Branch'}</h3>
        <input placeholder="Branch Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Branch Code (e.g. BR-CHN-02) *" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <input placeholder="Invoice Prefix (e.g. CHN-)" value={form.invoice_prefix} onChange={(e) => setForm({ ...form, invoice_prefix: e.target.value })} />
        <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
        <input placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input placeholder="GSTIN" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={form.is_main_branch} onChange={(e) => setForm({ ...form, is_main_branch: e.target.checked })} />
          Main Branch
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="setup-btn" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Update Branch' : 'Create Branch'}
          </button>
          {editingId && (
            <button type="button" className="secondary-btn" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p>Loading branches...</p>
      ) : branches.length === 0 ? (
        <p>No branches found.</p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {branches.map((b) => (
            <div key={b.id} className="summary-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{b.name}</strong> ({b.code}) {b.is_main_branch ? '• Main' : ''}
                <div style={{ fontSize: 13, color: '#5f6368' }}>
                  {[b.address, b.city, b.state, b.pincode].filter(Boolean).join(', ')}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="secondary-btn" onClick={() => handleEdit(b.id)}>Edit</button>
                <button type="button" className="secondary-btn" onClick={() => handleDelete(b.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
