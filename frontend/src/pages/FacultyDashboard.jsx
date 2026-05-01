import { useEffect, useState } from 'react';
import api from '../api/api';

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);

const monthLabel = (month) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
};

const FacultyDashboard = () => {
  const [visitDate, setVisitDate] = useState('');
  const [visits, setVisits] = useState([]);
  const [earnings, setEarnings] = useState({ amount_per_visit: 10000, max_monthly_amount: 30000, summary: [] });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadFacultyData = async () => {
    const [visitsRes, earningsRes] = await Promise.all([
      api.get('/faculty/visits'),
      api.get('/faculty/earnings-summary')
    ]);

    setVisits(visitsRes.data || []);
    setEarnings(earningsRes.data || { amount_per_visit: 10000, max_monthly_amount: 30000, summary: [] });
  };

  useEffect(() => {
    loadFacultyData().catch((err) => setError(err.response?.data?.message || 'Failed to load faculty dashboard'));
  }, []);

  const handleMarkVisit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      await api.post('/faculty/mark-visit', { date: visitDate });
      setVisitDate('');
      setMessage('Visit request submitted successfully.');
      await loadFacultyData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark visit');
    }
  };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Faculty Workspace</p>
          <h2>Professor of Practice attendance and earnings</h2>
          <p className="hero-text">
            Mark your visit dates here. Each request is sent to your admin for approval. Only approved visits count
            toward monthly earnings.
          </p>
        </div>
        <div className="stats-grid">
          <article className="metric-card">
            <span>Amount Per Visit</span>
            <strong>{formatCurrency(earnings.amount_per_visit)}</strong>
          </article>
          <article className="metric-card">
            <span>Monthly Cap</span>
            <strong>{formatCurrency(earnings.max_monthly_amount)}</strong>
          </article>
          <article className="metric-card">
            <span>Months With Earnings</span>
            <strong>{earnings.summary.length}</strong>
          </article>
        </div>
      </section>

      {message && <p className="success banner">{message}</p>}
      {error && <p className="error banner">{error}</p>}

      <section className="split-grid">
        <div className="card">
          <h3>Mark Visit</h3>
          <form onSubmit={handleMarkVisit}>
            <label>Visit Date</label>
            <input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} required />
            <button type="submit">Submit Attendance Request</button>
          </form>
        </div>

        <div className="card">
          <h3>Earnings Summary</h3>
          {earnings.summary.length === 0 ? (
            <p className="muted">No approved visits yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Approved Visits</th>
                    <th>Paid Visits</th>
                    <th>Extra Unpaid</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {earnings.summary.map((item) => (
                    <tr key={item.month}>
                      <td>{monthLabel(item.month)}</td>
                      <td>{item.approved_visits}</td>
                      <td>{item.counted_visits}</td>
                      <td>{item.extra_unpaid_visits}</td>
                      <td>{formatCurrency(item.total_amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <h3>Visit History</h3>
        {visits.length === 0 ? (
          <p className="muted">No visits submitted yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((visit) => (
                  <tr key={visit._id}>
                    <td>{new Date(visit.date).toLocaleDateString('en-GB')}</td>
                    <td>
                      <span className={`status-pill ${visit.status.toLowerCase()}`}>{visit.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default FacultyDashboard;
