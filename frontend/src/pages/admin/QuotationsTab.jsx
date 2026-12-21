import { useState, useEffect } from 'react';
import {
  FaPlus,
  FaSearch,
  FaEye,
  FaEdit,
  FaTrash,
  FaTrashRestore,
  FaPrint,
  FaWhatsapp,
  FaTimes,
  FaFileInvoiceDollar,
  FaCheckCircle
} from 'react-icons/fa';
import { CONTACT } from '../../data/packages.js';

const DEFAULT_INCLUSIONS = [
  'All transfers & sightseeing by sanitized private AC vehicle',
  'Handpicked 3★ / 4★ hotel accommodation with daily breakfast',
  'All toll taxes, parking fees, fuel & driver allowance',
  '24×7 dedicated Our Dream Trip WhatsApp concierge support'
];

const DEFAULT_EXCLUSIONS = [
  'Airfare / Train tickets to and from starting point',
  'Monument entry fees, safari & boating tickets (unless specified)',
  'Personal expenses, tips, laundry & meals not mentioned'
];

const emptyQuotation = {
  guestName: '',
  guestPhone: '',
  guestEmail: '',
  packageTitle: '',
  destination: '',
  pickupDate: '',
  returnDate: '',
  durationDays: 4,
  paxCount: 2,
  hotelCategory: '3★ Deluxe Hotel',
  vehicleType: 'Toyota Innova Crysta AC',
  baseAmount: 18000,
  gstRate: 5,
  discountAmount: 0,
  advancePaid: 0,
  status: 'draft',
  itinerary: [{ day: 1, title: 'Arrival & Local Sightseeing', desc: 'Pickup from Bhubaneswar Airport / Station and hotel check-in.' }],
  inclusions: [...DEFAULT_INCLUSIONS],
  exclusions: [...DEFAULT_EXCLUSIONS],
  notes: ''
};

export default function QuotationsTab({
  quotations = [],
  packagesList = [],
  vehicles = [],
  authHeaders,
  onReload,
  prefillLead,
  onClearPrefill
}) {
  const [showTrash, setShowTrash] = useState(false);
  const [trashList, setTrashList] = useState([]);
  const [search, setSearch] = useState('');
  const [showBuilder, setShowBuilder] = useState(false);
  const [editing, setEditing] = useState(null);
  const [previewQuote, setPreviewQuote] = useState(null);
  const [form, setForm] = useState(emptyQuotation);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (prefillLead) {
      setEditing(null);
      setForm({
        ...emptyQuotation,
        guestName: prefillLead.name || '',
        guestPhone: prefillLead.phone || '',
        guestEmail: prefillLead.email || '',
        destination: prefillLead.destination || '',
        packageTitle: prefillLead.destination ? `${prefillLead.destination} Custom Tour` : 'Custom Odisha Holiday',
        pickupDate: prefillLead.travelDate || '',
        paxCount: Number(prefillLead.pax) || 2,
        notes: prefillLead.notes || ''
      });
      setShowBuilder(true);
      onClearPrefill && onClearPrefill();
    }
  }, [prefillLead, onClearPrefill]);

  const loadTrash = async () => {
    try {
      const res = await fetch('/api/admin/quotations?trash=true', { headers: authHeaders });
      const d = await res.json();
      if (d.success) setTrashList(d.quotations || []);
    } catch {}
  };

  useEffect(() => {
    if (showTrash) loadTrash();
  }, [showTrash]);

  const calcTotals = (f) => {
    const base = Number(f.baseAmount) || 0;
    const disc = Number(f.discountAmount) || 0;
    const taxable = Math.max(0, base - disc);
    const gstAmt = Math.round((taxable * (Number(f.gstRate) || 0)) / 100);
    const total = taxable + gstAmt;
    const adv = Number(f.advancePaid) || 0;
    return { base, disc, gstAmt, total, adv, balance: Math.max(0, total - adv) };
  };

  const applyPackageTemplate = (slug) => {
    const pkg = packagesList.find(p => p.slug === slug);
    if (!pkg) return;
    setForm(prev => ({
      ...prev,
      packageTitle: pkg.title,
      destination: pkg.dest,
      durationDays: pkg.durationDays || 4,
      baseAmount: (pkg.price || 10000) * (Number(prev.paxCount) || 2),
      itinerary: Array.isArray(pkg.itinerary) && pkg.itinerary.length > 0
        ? pkg.itinerary.map((d, i) => ({ day: d.day || i + 1, title: d.title, desc: d.desc }))
        : prev.itinerary
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const totals = calcTotals(form);
    const payload = { ...form, totalAmount: totals.total, gstAmount: totals.gstAmt };
    try {
      const url = editing ? `/api/admin/quotations/${editing.id}` : '/api/admin/quotations';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (d.success) {
        setShowBuilder(false);
        onReload();
      } else {
        alert(d.error || 'Failed to save quotation');
      }
    } catch {
      alert('Network error saving quotation');
    } finally {
      setSaving(false);
    }
  };

  const moveToTrash = async (id) => {
    if (!window.confirm('Move this quotation to trash?')) return;
    await fetch(`/api/admin/quotations/${id}`, { method: 'DELETE', headers: authHeaders });
    onReload();
  };

  const restoreQuote = async (id) => {
    await fetch(`/api/admin/quotations/${id}/restore`, { method: 'POST', headers: authHeaders });
    loadTrash();
    onReload();
  };

  const permanentDelete = async (id) => {
    if (!window.confirm('Permanently delete this quotation? This cannot be undone.')) return;
    await fetch(`/api/admin/quotations/${id}/permanent`, { method: 'DELETE', headers: authHeaders });
    loadTrash();
  };

  const activeItems = showTrash ? trashList : quotations;
  const filtered = activeItems.filter(q => {
    const s = search.trim().toLowerCase();
    return !s ||
      (q.quoteNo || '').toLowerCase().includes(s) ||
      (q.guestName || '').toLowerCase().includes(s) ||
      (q.packageTitle || '').toLowerCase().includes(s) ||
      (q.destination || '').toLowerCase().includes(s);
  });

  const totals = calcTotals(form);

  return (
    <div className="admin-tab-content">
      <div className="admin-panel-box">
        <div className="admin-panel-toolbar">
          <div className="admin-filter-pills">
            <button className={`admin-pill ${!showTrash ? 'active' : ''}`} onClick={() => setShowTrash(false)}>
              Active Quotations ({quotations.length})
            </button>
            <button className={`admin-pill ${showTrash ? 'active' : ''}`} onClick={() => setShowTrash(true)}>
              Trash Bin ({trashList.length})
            </button>
          </div>

          <div className="admin-toolbar-right">
            <div className="admin-search-box">
              <FaSearch />
              <input type="text" placeholder="Search quote #, guest, package..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button
              type="button"
              className="btn btn-yellow btn-sm"
              onClick={() => { setEditing(null); setForm(emptyQuotation); setShowBuilder(true); }}
            >
              <FaPlus /> Create Quotation
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="admin-empty-state">
            <p>{showTrash ? 'Trash bin is empty.' : 'No quotations yet. Click Create Quotation to generate a branded proforma quote.'}</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Quote #</th>
                  <th>Guest</th>
                  <th>Tour / Destination</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(q => {
                  const qt = calcTotals(q);
                  return (
                    <tr key={q.id}>
                      <td><strong>{q.quoteNo || q.id}</strong></td>
                      <td>
                        <strong>{q.guestName}</strong>
                        <div className="table-subtext">{q.guestPhone}</div>
                      </td>
                      <td>
                        <strong>{q.packageTitle || q.destination}</strong>
                        <div className="table-subtext">{q.durationDays || 4} Days · {q.paxCount || 2} Pax · {q.vehicleType}</div>
                      </td>
                      <td>
                        <strong>₹{qt.total.toLocaleString('en-IN')}</strong>
                        <div className="table-subtext">Adv: ₹{qt.adv.toLocaleString('en-IN')} | Bal: ₹{qt.balance.toLocaleString('en-IN')}</div>
                      </td>
                      <td>
                        <span className={`quote-status-tag st-${q.status || 'draft'}`}>{(q.status || 'draft').toUpperCase()}</span>
                      </td>
                      <td>
                        <div className="table-action-btns">
                          {!showTrash ? (
                            <>
                              <button type="button" className="icon-act-btn quote" title="Preview / Print" onClick={() => setPreviewQuote(q)}>
                                <FaEye />
                              </button>
                              <button type="button" className="icon-act-btn edit" title="Edit" onClick={() => { setEditing(q); setForm({ ...emptyQuotation, ...q }); setShowBuilder(true); }}>
                                <FaEdit />
                              </button>
                              <button type="button" className="icon-act-btn del" title="Move to Trash" onClick={() => moveToTrash(q.id)}>
                                <FaTrash />
                              </button>
                            </>
                          ) : (
                            <>
                              <button type="button" className="icon-act-btn wa" title="Restore" onClick={() => restoreQuote(q.id)}>
                                <FaTrashRestore />
                              </button>
                              <button type="button" className="icon-act-btn del" title="Delete Forever" onClick={() => permanentDelete(q.id)}>
                                <FaTrash />
                              </button>
                            </>
                          )}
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

      {/* Quotation Builder Modal */}
      {showBuilder && (
        <div className="admin-modal-overlay" onClick={() => setShowBuilder(false)}>
          <div className="admin-modal-card admin-modal-wide" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h3><FaFileInvoiceDollar /> {editing ? `Edit Quotation (${editing.quoteNo})` : 'New Proforma Quotation Builder'}</h3>
              <button type="button" className="modal-close-x" onClick={() => setShowBuilder(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave} className="admin-modal-form">
              <label className="full-width">
                <span>Quick-Fill from Tour Package Template (Optional)</span>
                <select onChange={e => applyPackageTemplate(e.target.value)} defaultValue="">
                  <option value="">-- Select a Package to Auto-Populate Itinerary &amp; Price --</option>
                  {packagesList.map(p => (
                    <option key={p.slug} value={p.slug}>{p.title} ({p.days} - ₹{p.price})</option>
                  ))}
                </select>
              </label>

              <div className="modal-grid-3">
                <label>
                  <span>Guest Name *</span>
                  <input type="text" required value={form.guestName} onChange={e => setForm({ ...form, guestName: e.target.value })} />
                </label>
                <label>
                  <span>Guest Phone *</span>
                  <input type="tel" required value={form.guestPhone} onChange={e => setForm({ ...form, guestPhone: e.target.value })} />
                </label>
                <label>
                  <span>Guest Email</span>
                  <input type="email" value={form.guestEmail} onChange={e => setForm({ ...form, guestEmail: e.target.value })} />
                </label>
                <label>
                  <span>Package Title *</span>
                  <input type="text" required value={form.packageTitle} onChange={e => setForm({ ...form, packageTitle: e.target.value })} placeholder="Puri Konark Golden Triangle" />
                </label>
                <label>
                  <span>Destination</span>
                  <input type="text" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
                </label>
                <label>
                  <span>Status</span>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent to Guest</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
                <label>
                  <span>Pickup Date</span>
                  <input type="date" value={form.pickupDate} onChange={e => setForm({ ...form, pickupDate: e.target.value })} />
                </label>
                <label>
                  <span>Duration (Days)</span>
                  <input type="number" min="1" value={form.durationDays} onChange={e => setForm({ ...form, durationDays: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Travellers (Pax)</span>
                  <input type="number" min="1" value={form.paxCount} onChange={e => setForm({ ...form, paxCount: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Hotel Category</span>
                  <input type="text" value={form.hotelCategory} onChange={e => setForm({ ...form, hotelCategory: e.target.value })} />
                </label>
                <label>
                  <span>Assigned Vehicle</span>
                  <select value={form.vehicleType} onChange={e => setForm({ ...form, vehicleType: e.target.value })}>
                    <option value="Maruti Suzuki Swift Dzire AC">Maruti Suzuki Swift Dzire AC</option>
                    <option value="Maruti Suzuki Ertiga AC">Maruti Suzuki Ertiga AC</option>
                    <option value="Toyota Innova Crysta AC">Toyota Innova Crysta AC</option>
                    <option value="Force Tempo Traveller AC">Force Tempo Traveller AC</option>
                    <option value="Force Urbania Luxury Van">Force Urbania Luxury Van</option>
                    {vehicles.map(v => <option key={v.id} value={v.name}>{v.name}</option>)}
                  </select>
                </label>
                <label>
                  <span>Base Package Amount (₹)</span>
                  <input type="number" min="0" value={form.baseAmount} onChange={e => setForm({ ...form, baseAmount: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Discount (₹)</span>
                  <input type="number" min="0" value={form.discountAmount} onChange={e => setForm({ ...form, discountAmount: Number(e.target.value) })} />
                </label>
                <label>
                  <span>GST (%)</span>
                  <input type="number" min="0" max="28" value={form.gstRate} onChange={e => setForm({ ...form, gstRate: Number(e.target.value) })} />
                </label>
                <label>
                  <span>Advance Paid (₹)</span>
                  <input type="number" min="0" value={form.advancePaid} onChange={e => setForm({ ...form, advancePaid: Number(e.target.value) })} />
                </label>
              </div>

              <div className="quote-calc-summary">
                <span>Subtotal: ₹{totals.base.toLocaleString('en-IN')}</span>
                <span>Discount: -₹{totals.disc.toLocaleString('en-IN')}</span>
                <span>GST ({form.gstRate}%): ₹{totals.gstAmt.toLocaleString('en-IN')}</span>
                <strong>Grand Total: ₹{totals.total.toLocaleString('en-IN')}</strong>
                <span className="bal">Balance Due: ₹{totals.balance.toLocaleString('en-IN')}</span>
              </div>

              {/* Day-wise Itinerary */}
              <div className="quote-itinerary-box">
                <div className="qi-head">
                  <strong>Day-Wise Itinerary ({form.itinerary.length} Days)</strong>
                  <button
                    type="button"
                    className="btn btn-navy-outline btn-sm"
                    onClick={() => setForm(prev => ({
                      ...prev,
                      itinerary: [...prev.itinerary, { day: prev.itinerary.length + 1, title: '', desc: '' }]
                    }))}
                  >
                    + Add Day
                  </button>
                </div>
                {form.itinerary.map((d, idx) => (
                  <div key={idx} className="qi-row">
                    <span className="qi-day-tag">Day {idx + 1}</span>
                    <input
                      type="text"
                      placeholder="Day Title"
                      value={d.title}
                      onChange={e => {
                        const next = [...form.itinerary];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, itinerary: next });
                      }}
                    />
                    <input
                      type="text"
                      placeholder="Sightseeing description..."
                      value={d.desc}
                      onChange={e => {
                        const next = [...form.itinerary];
                        next[idx] = { ...next[idx], desc: e.target.value };
                        setForm({ ...form, itinerary: next });
                      }}
                    />
                    <button
                      type="button"
                      className="icon-act-btn del"
                      onClick={() => setForm(prev => ({ ...prev, itinerary: prev.itinerary.filter((_, i) => i !== idx) }))}
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>

              <div className="admin-modal-foot">
                <button type="button" className="btn btn-navy-outline btn-sm" onClick={() => setShowBuilder(false)}>Cancel</button>
                <button type="submit" className="btn btn-yellow btn-sm" disabled={saving}>
                  <FaCheckCircle /> {saving ? 'Saving...' : 'Save Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Branded Proforma Preview Modal */}
      {previewQuote && (() => {
        const pt = calcTotals(previewQuote);
        const cleanWa = (previewQuote.guestPhone || '').replace(/\D/g, '');
        const waText = encodeURIComponent(
          `*OUR DREAM TRIP - TOUR QUOTATION (${previewQuote.quoteNo})*\n` +
          `Dear ${previewQuote.guestName},\n` +
          `Package: *${previewQuote.packageTitle}*\n` +
          `Duration: ${previewQuote.durationDays} Days | Guests: ${previewQuote.paxCount}\n` +
          `Vehicle: ${previewQuote.vehicleType}\n` +
          `Total Quote: *₹${pt.total.toLocaleString('en-IN')}* (incl. GST)\n` +
          `For confirmation call ${CONTACT.phone} | www.ourdreamtrip.com`
        );
        return (
          <div className="admin-modal-overlay" onClick={() => setPreviewQuote(null)}>
            <div className="admin-modal-card admin-modal-wide quote-preview-sheet" onClick={e => e.stopPropagation()}>
              <div className="quote-preview-actions no-print">
                <button type="button" className="btn btn-navy btn-sm" onClick={() => window.print()}>
                  <FaPrint /> Print / Save PDF
                </button>
                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa.length === 10 ? '91' + cleanWa : cleanWa}?text=${waText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-yellow btn-sm"
                  >
                    <FaWhatsapp /> Share via WhatsApp
                  </a>
                )}
                <button type="button" className="modal-close-x" onClick={() => setPreviewQuote(null)}><FaTimes /></button>
              </div>

              <div className="quote-sheet-body">
                <div className="quote-sheet-header">
                  <div>
                    <h2>OUR DREAM TRIP</h2>
                    <p>Holidays &amp; Tours · Premier DMC for Odisha &amp; India</p>
                    <small>{CONTACT.address}</small><br />
                    <small>Phone: {CONTACT.phone} | Email: {CONTACT.email}</small>
                  </div>
                  <div className="quote-sheet-meta">
                    <span className="qs-badge">PROFORMA QUOTATION</span>
                    <strong>{previewQuote.quoteNo}</strong>
                    <small>Date: {new Date(previewQuote.createdAt || Date.now()).toLocaleDateString('en-IN')}</small>
                  </div>
                </div>

                <div className="quote-guest-strip">
                  <div><strong>Prepared For:</strong> {previewQuote.guestName} ({previewQuote.guestPhone})</div>
                  <div><strong>Trip:</strong> {previewQuote.packageTitle} ({previewQuote.durationDays} Days · {previewQuote.paxCount} Pax)</div>
                  <div><strong>Hotel &amp; Cab:</strong> {previewQuote.hotelCategory} · {previewQuote.vehicleType}</div>
                </div>

                {Array.isArray(previewQuote.itinerary) && previewQuote.itinerary.length > 0 && (
                  <div className="quote-sheet-section">
                    <h4>Proposed Itinerary</h4>
                    {previewQuote.itinerary.map((d, i) => (
                      <div key={i} className="qs-itin-item">
                        <strong>Day {d.day || i + 1}: {d.title}</strong>
                        <p>{d.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="quote-sheet-pricing">
                  <div><span>Package Base Cost</span><strong>₹{pt.base.toLocaleString('en-IN')}</strong></div>
                  {pt.disc > 0 && <div><span>Special Discount</span><strong>- ₹{pt.disc.toLocaleString('en-IN')}</strong></div>}
                  <div><span>GST ({previewQuote.gstRate || 0}%)</span><strong>₹{pt.gstAmt.toLocaleString('en-IN')}</strong></div>
                  <div className="qs-grand"><span>Grand Total</span><strong>₹{pt.total.toLocaleString('en-IN')}</strong></div>
                  <div><span>Advance Paid</span><strong>₹{pt.adv.toLocaleString('en-IN')}</strong></div>
                  <div className="qs-bal"><span>Balance Due</span><strong>₹{pt.balance.toLocaleString('en-IN')}</strong></div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
