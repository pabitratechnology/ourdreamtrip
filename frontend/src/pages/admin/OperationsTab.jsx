import { useState } from 'react';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaCheckCircle } from 'react-icons/fa';

const SECTION_CONFIG = {
  vehicles: {
    title: 'Vehicles & Fleet Registry',
    endpoint: 'vehicles',
    fields: [
      { key: 'name', label: 'Vehicle Name', required: true, placeholder: 'Toyota Innova Crysta AC' },
      { key: 'category', label: 'Category', placeholder: 'Premium SUV / Sedan / Coach' },
      { key: 'capacity', label: 'Seating Capacity', placeholder: '7+1' },
      { key: 'ratePerKm', label: 'Rate / km (₹)', type: 'number' },
      { key: 'baseFare', label: 'Min. Day Fare (₹)', type: 'number' },
      { key: 'regNumber', label: 'Registration No.', placeholder: 'OD-02-XX-0000' },
      { key: 'status', label: 'Status', type: 'select', options: ['available', 'on_trip', 'maintenance'] }
    ]
  },
  drivers: {
    title: 'Verified Chauffeurs & Drivers',
    endpoint: 'drivers',
    fields: [
      { key: 'name', label: 'Driver Name', required: true, placeholder: 'Bikash Nayak' },
      { key: 'phone', label: 'Mobile Number', required: true, placeholder: '+91 94370 00000' },
      { key: 'licenseNo', label: 'DL Number', placeholder: 'OD02-2016...' },
      { key: 'experience', label: 'Experience', placeholder: '8 Years' },
      { key: 'assignedVehicle', label: 'Assigned Vehicle', placeholder: 'Innova Crysta' },
      { key: 'status', label: 'Status', type: 'select', options: ['available', 'on_trip', 'off_duty'] }
    ]
  },
  hotels: {
    title: 'Partner Hotels & Resorts',
    endpoint: 'hotels',
    fields: [
      { key: 'name', label: 'Hotel / Resort Name', required: true, placeholder: 'Mayfair Heritage Puri' },
      { key: 'city', label: 'City / Destination', required: true, placeholder: 'Puri' },
      { key: 'stars', label: 'Star Rating', type: 'number' },
      { key: 'roomType', label: 'Room Category', placeholder: 'Deluxe Sea-View' },
      { key: 'mealPlan', label: 'Meal Plan', placeholder: 'CP / MAP' },
      { key: 'b2bRate', label: 'B2B Rate (₹)', type: 'number' },
      { key: 'rackRate', label: 'Rack Rate (₹)', type: 'number' },
      { key: 'phone', label: 'Reservation Phone', placeholder: '+91 ...' }
    ]
  },
  locations: {
    title: 'Destinations & Pickup Hubs',
    endpoint: 'locations',
    fields: [
      { key: 'name', label: 'Location / Hub Name', required: true, placeholder: 'Puri Jagannath Dham' },
      { key: 'district', label: 'District', placeholder: 'Puri' },
      { key: 'state', label: 'State', placeholder: 'Odisha' },
      { key: 'category', label: 'Theme / Category', placeholder: 'Spiritual & Beach' },
      { key: 'distanceFromBbsr', label: 'Distance from Bhubaneswar', placeholder: '60 km' }
    ]
  },
  pricing: {
    title: 'Cab & Route Tariff Chart',
    endpoint: 'pricing',
    fields: [
      { key: 'route', label: 'Route / Circuit', required: true, placeholder: 'Bhubaneswar Airport → Puri' },
      { key: 'vehicleType', label: 'Vehicle Type', required: true, placeholder: 'Sedan / Innova Crysta' },
      { key: 'distanceKm', label: 'Distance (km)', type: 'number' },
      { key: 'oneWayRate', label: 'One-Way Rate (₹)', type: 'number' },
      { key: 'roundTripRate', label: 'Round-Trip Rate (₹)', type: 'number' },
      { key: 'driverBatta', label: 'Driver Batta (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', placeholder: 'Toll & parking included' }
    ]
  },
  offers: {
    title: 'Promo Coupons & Seasonal Offers',
    endpoint: 'offers',
    fields: [
      { key: 'title', label: 'Offer Title', required: true, placeholder: 'Early Bird Odisha Offer' },
      { key: 'code', label: 'Coupon Code', required: true, placeholder: 'ODISHA500' },
      { key: 'discountType', label: 'Discount Type', type: 'select', options: ['flat', 'percent'] },
      { key: 'discountValue', label: 'Discount Value', type: 'number', required: true },
      { key: 'minOrder', label: 'Min. Booking (₹)', type: 'number' },
      { key: 'validUntil', label: 'Valid Until', type: 'date' }
    ]
  }
};

export default function OperationsTab({
  section = 'vehicles',
  items = [],
  authHeaders,
  onReload
}) {
  const cfg = SECTION_CONFIG[section] || SECTION_CONFIG.vehicles;
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    const initial = {};
    cfg.fields.forEach(f => {
      initial[f.key] = f.options ? f.options[0] : '';
    });
    setEditing(null);
    setForm(initial);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ ...item });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/${cfg.endpoint}/${editing.id}` : `/api/admin/${cfg.endpoint}`;
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(form)
      });
      const d = await res.json();
      if (d.success) {
        setShowModal(false);
        onReload();
      } else {
        alert(d.error || 'Failed to save record');
      }
    } catch {
      alert('Network error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    await fetch(`/api/admin/${cfg.endpoint}/${id}`, { method: 'DELETE', headers: authHeaders });
    onReload();
  };

  return (
    <div className="admin-tab-content">
      <div className="admin-panel-box">
        <div className="admin-panel-toolbar">
          <h3 style={{ margin: 0 }}>{cfg.title} ({items.length})</h3>
          <button type="button" className="btn btn-yellow btn-sm" onClick={openAdd}>
            <FaPlus /> Add New
          </button>
        </div>

        {items.length === 0 ? (
          <div className="admin-empty-state">No records added yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  {cfg.fields.slice(0, 5).map(f => <th key={f.key}>{f.label}</th>)}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    {cfg.fields.slice(0, 5).map(f => (
                      <td key={f.key}>
                        {item[f.key] !== undefined && item[f.key] !== '' ? String(item[f.key]) : '—'}
                      </td>
                    ))}
                    <td>
                      <div className="table-action-btns">
                        <button type="button" className="icon-act-btn edit" title="Edit" onClick={() => openEdit(item)}>
                          <FaEdit />
                        </button>
                        <button type="button" className="icon-act-btn del" title="Delete" onClick={() => handleDelete(item.id)}>
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal-card" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3>{editing ? `Edit ${cfg.title}` : `Add to ${cfg.title}`}</h3>
              <button type="button" className="modal-close-x" onClick={() => setShowModal(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-form">
              <div className="modal-grid-2">
                {cfg.fields.map(f => (
                  <label key={f.key}>
                    <span>{f.label}{f.required ? ' *' : ''}</span>
                    {f.type === 'select' ? (
                      <select value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })}>
                        {f.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input
                        type={f.type || 'text'}
                        required={Boolean(f.required)}
                        placeholder={f.placeholder || ''}
                        value={form[f.key] ?? ''}
                        onChange={e => setForm({
                          ...form,
                          [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value
                        })}
                      />
                    )}
                  </label>
                ))}
              </div>
              <div className="admin-modal-foot">
                <button type="button" className="btn btn-navy-outline btn-sm" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-yellow btn-sm" disabled={saving}>
                  <FaCheckCircle /> {saving ? 'Saving...' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
