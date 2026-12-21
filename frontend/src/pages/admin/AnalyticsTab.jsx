import { FaRupeeSign, FaChartLine, FaCalendarCheck, FaUserPlus, FaCar, FaHotel } from 'react-icons/fa';

export default function AnalyticsTab({
  stats = {},
  bookings = [],
  leads = [],
  quotations = [],
  vehicles = [],
  hotels = [],
  drivers = []
}) {
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
  const conversionRate = bookings.length > 0 ? Math.round((confirmedBookings / bookings.length) * 100) : 0;
  const leadConverted = leads.filter(l => l.status === 'converted').length;
  const leadConvRate = leads.length > 0 ? Math.round((leadConverted / leads.length) * 100) : 0;

  const destMap = {};
  bookings.forEach(b => {
    const key = (b.destination || 'Odisha Custom').split(',')[0].trim();
    destMap[key] = (destMap[key] || 0) + 1;
  });
  const topDests = Object.entries(destMap).sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="admin-tab-content">
      {/* Executive KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="kpi-label"><FaRupeeSign /> Total Quoted Pipeline</span>
          <strong className="kpi-val">₹{(stats.quotedTotal || 0).toLocaleString('en-IN')}</strong>
          <small className="kpi-sub">{quotations.length} active quotations</small>
        </div>
        <div className="admin-kpi-card">
          <span className="kpi-label"><FaChartLine /> Confirmed Quote Revenue</span>
          <strong className="kpi-val text-green">₹{(stats.confirmedQuotationRevenue || 0).toLocaleString('en-IN')}</strong>
          <small className="kpi-sub">Advance Collected: ₹{(stats.advanceCollected || 0).toLocaleString('en-IN')}</small>
        </div>
        <div className="admin-kpi-card">
          <span className="kpi-label"><FaCalendarCheck /> Booking Conversion</span>
          <strong className="kpi-val text-sky">{conversionRate}%</strong>
          <small className="kpi-sub">{confirmedBookings} of {bookings.length} bookings confirmed</small>
        </div>
        <div className="admin-kpi-card">
          <span className="kpi-label"><FaUserPlus /> Lead Conversion</span>
          <strong className="kpi-val text-purple">{leadConvRate}%</strong>
          <small className="kpi-sub">{leadConverted} of {leads.length} leads converted</small>
        </div>
      </div>

      <div className="analytics-two-col">
        {/* Top Destinations */}
        <div className="admin-panel-box">
          <h3 style={{ marginTop: 0 }}>Top Requested Destinations</h3>
          {topDests.length === 0 ? (
            <p className="table-subtext">No booking destination data recorded yet.</p>
          ) : (
            <div className="analytics-bar-list">
              {topDests.map(([dest, count]) => {
                const pct = Math.min(100, Math.round((count / Math.max(1, bookings.length)) * 100));
                return (
                  <div key={dest} className="analytics-bar-row">
                    <div className="ab-head">
                      <strong>{dest}</strong>
                      <span>{count} enquiries ({pct}%)</span>
                    </div>
                    <div className="ab-track">
                      <div className="ab-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ecosystem Inventory Snapshot */}
        <div className="admin-panel-box">
          <h3 style={{ marginTop: 0 }}>DMC Ecosystem Overview</h3>
          <div className="ecosystem-stat-list">
            <div className="eco-stat-row">
              <span><FaCar /> Fleet Vehicles Available</span>
              <strong>{vehicles.filter(v => v.status === 'available').length} / {vehicles.length}</strong>
            </div>
            <div className="eco-stat-row">
              <span><FaUserPlus /> Active Chauffeurs</span>
              <strong>{drivers.filter(d => d.status === 'available').length} / {drivers.length}</strong>
            </div>
            <div className="eco-stat-row">
              <span><FaHotel /> Partner Hotels &amp; Resorts</span>
              <strong>{hotels.length}</strong>
            </div>
            <div className="eco-stat-row">
              <span><FaCalendarCheck /> Pending Booking Inquiries</span>
              <strong>{bookings.filter(b => b.status === 'new').length}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
