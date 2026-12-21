import { useState } from 'react';
import {
  FaPlus,
  FaSearch,
  FaPhoneAlt,
  FaWhatsapp,
  FaFileInvoiceDollar,
  FaEdit,
  FaTrash,
  FaTimes,
  FaUserPlus,
  FaCheckCircle
} from 'react-icons/fa';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New', color: '#0284c7', bg: '#e0f2fe' },
  { value: 'contacted', label: 'Contacted', color: '#d97706', bg: '#fef3c7' },
  { value: 'quoted', label: 'Quoted', color: '#7c3aed', bg: '#ede9fe' },
  { value: 'converted', label: 'Converted', color: '#059669', bg: '#d1fae5' },
  { value: 'lost', label: 'Lost', color: '#dc2626', bg: '#fee2e2' }
];

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  destination: '',
  travelDate: '',
  pax: 2,
  budget: '',
  source: 'Website / WhatsApp',
  status: 'new',
  notes: ''
};

export default function LeadsTab({
  leads = [],
  authHeaders,
  onReload,
  onConvertToQuotation
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const filtered = leads.filter(l => {
    const matchStatus = statusFilter === 'all' || (l.status || 'new') === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q ||
      (l.name || '').toLowerCase().includes(q) ||
      (l.phone || '').toLowerCase().includes(q) ||
      (l.destination || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const openAdd = () => {
    setEditingLead(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (lead) => {
    setEditingLead(lead);
    setForm({ ...emptyForm, ...lead });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingLead ? `/api/admin/leads/${editingLead.id}` : '/api/admin/leads';
      const method = editingLead ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        onReload();
      } else {
        alert(data.error || 'Failed to save lead');
      }
    } catch {
      alert('Network error while saving lead');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status })
    });
    onReload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    await fetch(`/api/admin/leads/${id}`, { method: 'DELETE', headers: authHeaders });
    onReload();
  };

  const getBadge = (status) => STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];

  return (
    <div className="admin-tab-content">
      {/* KPI Summary Strip */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="kpi-label">Total CRM Leads</span>
          <strong className="kpi-val">{leads.length}</strong>
        </div>
        <div className="admin-kpi-card">
          <span className="kpi-label">New / Uncontacted</span>
          <strong className="kpi-val text-sky">{leads.filter(l => (l.status || 'new') === 'new').length}</strong>
        </div>
        <div className="admin-kpi-card">
          <span className="kpi-label">Quotation Sent</span>
          <strong className="kpi-val text-purple">{leads.filter(l => l.status === 'quoted').length}</strong>
        </div>
        <div className="admin-kpi-card">
          <span className="kpi-label">Converted Deals</span>
          <strong className="kpi-val text-green">{leads.filter(l => l.status === 'converted').length}</strong>
        </div>
      </div>

      {/* Controls */}
      <div className="admin-panel-box">
        <div className="admin-panel-toolbar">
          <div className="admin-filter-pills">
            <button
              className={`admin-pill ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All ({leads.length})
            </button>
            {STATUS_OPTIONS.map(s => (
              <button
                key={s.value}
                className={`admin-pill ${statusFilter === s.value ? 'active' : ''}`}
                onClick={() => setStatusFilter(s.value)}
              >
                {s.label} ({leads.filter(l => (l.status || 'new') === s.value).length})
              </button>
            ))}
          </div>

          <div className="admin-toolbar-right">
            <div className="admin-search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Search name, phone, destination..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-yellow btn-sm" onClick={openAdd}>
              <FaUserPlus /> Add Lead
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="admin-empty-state">
            <p>No leads found matching your filter. Click <strong>Add Lead</strong> to log a new enquiry.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Guest / Lead</th>
                  <th>Destination &amp; Date</th>
                  <th>Pax &amp; Budget</th>
                  <th>Source</th>
                  <th>Pipeline Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(lead => {
                  const badge = getBadge(lead.status);
                  const cleanPhone = (lead.phone || '').replace(/\D/g, '');
                  return (
                    <tr key={lead.id}>
                      <td>
                        <strong>{lead.name || 'Guest'}</strong>
                        <div className="table-subtext">{lead.phone}</div>
                        {lead.email && <div className="table-subtext">{lead.email}</div>}
                      </td>
                      <td>
                        <strong>{lead.destination || 'Custom Odisha Tour'}</strong>
                        <div className="table-subtext">{lead.travelDate || 'Flexible Dates'}</div>
                        {lead.notes && <div className="table-note">{lead.notes}</div>}
                      </td>
                      <td>
                        <span>{lead.pax || 2} Guests</span>
                        {lead.budget && <div className="table-subtext">Budget: ₹{lead.budget}</div>}
                      </td>
                      <td><span className="source-chip">{lead.source || 'Direct'}</span></td>
                      <td>
                        <select
                          value={lead.status || 'new'}
                          onChange={e => handleStatusChange(lead.id, e.target.value)}
                          className="status-select-pill"
                          style={{ color: badge.color, background: badge.bg, borderColor: badge.color }}
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="table-action-btns">
                          {cleanPhone && (
                            <>
                              <a href={`tel:${lead.phone}`} className="icon-act-btn call" title="Call">
                                <FaPhoneAlt />
                              </a>
                              <a
                                href={`https://wa.me/${cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone}`}
                                target="_blank"
                                rel="noreferrer"
                                className="icon-act-btn wa"
                                title="WhatsApp"
                              >
                                <FaWhatsapp />
                              </a>
                            </>
                          )}
                          <button
                            type="button"
                            className="icon-act-btn quote"
                            title="Convert to Quotation"
                            onClick={() => onConvertToQuotation && onConvertToQuotation(lead)}
                          >
                            <FaFileInvoiceDollar />
                          </button>
                          <button type="button" className="icon-act-btn edit" title="Edit" onClick={() => openEdit(lead)}>
                            <FaEdit />
                          </button>
                          <button type="button" className="icon-act-btn del" title="Delete" onClick={() => handleDelete(lead.id)}>
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Lead Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal-card" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3>{editingLead ? 'Edit Lead Details' : 'Add New CRM Lead'}</h3>
              <button type="button" className="modal-close-x" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-form">
              <div className="modal-grid-2">
                <label>
                  <span>Guest Name *</span>
                  <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Rajesh Kumar" />
                </label>
                <label>
                  <span>Phone / WhatsApp *</span>
                  <input type="tel" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
                </label>
                <label>
                  <span>Email</span>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="guest@email.com" />
                </label>
                <label>
                  <span>Destination</span>
                  <input type="text" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="Puri, Konark, Chilika" />
                </label>
                <label>
                  <span>Travel Date</span>
                  <input type="date" value={form.travelDate} onChange={e => setForm({ ...form, travelDate: e.target.value })} />
                </label>
                <label>
                  <span>No. of Travellers</span>
                  <input type="number" min="1" value={form.pax} onChange={e => setForm({ ...form, pax: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Approx. Budget (₹)</span>
                  <input type="text" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} placeholder="e.g. 25000" />
                </label>
                <label>
                  <span>Lead Source</span>
                  <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                    <option value="Website / WhatsApp">Website / WhatsApp</option>
                    <option value="Direct Call">Direct Call</option>
                    <option value="Google Business">Google Business</option>
                    <option value="Facebook / Instagram">Facebook / Instagram</option>
                    <option value="Referral / B2B">Referral / B2B</option>
                  </select>
                </label>
              </div>
              <label className="full-width">
                <span>Follow-up Notes</span>
                <textarea rows="3" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Hotel preference, cab type, pickup point..." />
              </label>
              <div className="admin-modal-foot">
                <button type="button" className="btn btn-navy-outline btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-yellow btn-sm" disabled={saving}>
                  <FaCheckCircle /> {saving ? 'Saving...' : (editingLead ? 'Update Lead' : 'Save Lead')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
