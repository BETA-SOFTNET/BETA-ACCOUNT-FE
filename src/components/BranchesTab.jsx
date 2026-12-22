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

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #dadce0',
  fontSize: '14px',
  outline: 'none',
  background: '#fff',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 500,
  color: '#5f6368',
  marginBottom: '6px',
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
    <div className="content-section" style={{ maxWidth: 860 }}>
      <h2 style={{ marginBottom: 4 }}>Branches</h2>
      <p className="card-desc" style={{ marginBottom: 20 }}>
        Create and manage branches for <strong>{email}</strong>.
      </p>

      {error && (
        <div style={{ color: '#c5221f', background: '#fce8e6', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="summary-card"
        style={{ padding: 24, marginBottom: 24, borderRadius: 12, border: '1px solid #e0e0e0' }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 16, fontSize: 16 }}>
          {editingId ? 'Edit Branch' : 'Create Branch'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          <div>
            <label style={labelStyle}>Branch Name *</label>
            <input style={inputStyle} placeholder="e.g. Chennai Anna Nagar" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Branch Code *</label>
            <input style={inputStyle} placeholder="e.g. BR-CHN-02" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Invoice Prefix</label>
            <input style={inputStyle} placeholder="e.g. CHN-" value={form.invoice_prefix} onChange={(e) => setForm({ ...form, invoice_prefix: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Phone</label>
            <input style={inputStyle} placeholder="10-digit phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Address</label>
            <input style={inputStyle} placeholder="Street address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>City</label>
            <input style={inputStyle} placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>State</label>
            <input style={inputStyle} placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Pincode</label>
            <input style={inputStyle} placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>GSTIN</label>
            <input style={inputStyle} placeholder="15-character GSTIN" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
          </div>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 16, fontSize: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={form.is_main_branch} onChange={(e) => setForm({ ...form, is_main_branch: e.target.checked })} />
          Set as Main Branch
        </label>

        <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
          <button
            type="submit"
            disabled={saving}
            style={{ background: '#1a73e8', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 500, cursor: 'pointer' }}
          >
            {saving ? 'Saving...' : editingId ? 'Update Branch' : 'Create Branch'}
          </button>
          {editingId && (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p style={{ color: '#5f6368' }}>Loading branches...</p>
      ) : branches.length === 0 ? (
        <div className="summary-card" style={{ padding: 24, textAlign: 'center', color: '#5f6368', borderRadius: 12 }}>
          No branches found. Create your first branch above.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {branches.map((b) => (
            <div
              key={b.id}
              className="summary-card"
              style={{ padding: 16, borderRadius: 12, border: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 15 }}>{b.name}</strong>
                  <span style={{ fontSize: 12, color: '#5f6368', background: '#f1f3f4', padding: '2px 8px', borderRadius: 999 }}>
                    {b.code}
                  </span>
                  {Boolean(b.is_main_branch) && (
                    <span style={{ fontSize: 11, color: '#137333', background: '#e6f4ea', padding: '2px 8px', borderRadius: 999, fontWeight: 600 }}>
                      Main
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 13, color: '#5f6368', marginTop: 4 }}>
                  {[b.address, b.city, b.state, b.pincode].filter(Boolean).join(', ')}
                  {b.gstin ? ` • GSTIN: ${b.gstin}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="secondary-btn" onClick={() => handleEdit(b.id)}>Edit</button>
                <button type="button" className="secondary-btn" style={{ color: '#c5221f' }} onClick={() => handleDelete(b.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
