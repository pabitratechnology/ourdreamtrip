import { useState } from 'react';
import { FaUserShield, FaPlus, FaTrash, FaTimes, FaCheckCircle } from 'react-icons/fa';

export default function UsersTab({ users = [], authHeaders, onReload }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', email: '', phone: '', role: 'manager', status: 'active' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(form)
      });
      const d = await res.json();
      if (d.success) {
        setShowModal(false);
        setForm({ name: '', username: '', email: '', phone: '', role: 'manager', status: 'active' });
        onReload();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (id, role) => {
    await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ role })
    });
    onReload();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this team member?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: authHeaders });
    onReload();
  };

  return (
    <div className="admin-tab-content">
      <div className="admin-panel-box">
        <div className="admin-panel-toolbar">
          <h3 style={{ margin: 0 }}><FaUserShield /> Team &amp; Sub-Admin Staff ({users.length})</h3>
          <button type="button" className="btn btn-yellow btn-sm" onClick={() => setShowModal(true)}>
            <FaPlus /> Add Staff Member
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username &amp; Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td>
                    <div>{u.username}</div>
                    <div className="table-subtext">{u.email}</div>
                  </td>
                  <td>{u.phone || '—'}</td>
                  <td>
                    <select
                      value={u.role || 'manager'}
                      onChange={e => handleRoleChange(u.id, e.target.value)}
                      className="sort-select"
                    >
                      <option value="superadmin">Super Admin</option>
                      <option value="manager">Operations Manager</option>
                      <option value="sales">Sales / Quotes</option>
                      <option value="subadmin">Sub-Admin</option>
                    </select>
                  </td>
                  <td>
                    <button type="button" className="icon-act-btn del" title="Remove" onClick={() => handleDelete(u.id)}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal-card" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3>Add Team Member</h3>
              <button type="button" className="modal-close-x" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-form">
              <div className="modal-grid-2">
                <label>
                  <span>Full Name *</span>
                  <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </label>
                <label>
                  <span>Username *</span>
                  <input type="text" required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
                </label>
                <label>
                  <span>Email *</span>
                  <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </label>
                <label>
                  <span>Phone</span>
                  <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </label>
                <label>
                  <span>Role</span>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    <option value="superadmin">Super Admin</option>
                    <option value="manager">Operations Manager</option>
                    <option value="sales">Sales / Quotes</option>
                    <option value="subadmin">Sub-Admin</option>
                  </select>
                </label>
              </div>
              <div className="admin-modal-foot">
                <button type="button" className="btn btn-navy-outline btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-yellow btn-sm" disabled={saving}>
                  <FaCheckCircle /> {saving ? 'Adding...' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
