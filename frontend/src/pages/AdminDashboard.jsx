import { useEffect, useState } from 'react';
import api from '../api/api';

const initialFacultyForm = {
  name: '',
  email: '',
  password: ''
};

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

const AdminDashboard = () => {
  const [facultyForm, setFacultyForm] = useState(initialFacultyForm);
  const [facultyList, setFacultyList] = useState([]);
  const [pendingVisits, setPendingVisits] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [payslipForm, setPayslipForm] = useState({
    faculty_id: '',
    month: new Date().toISOString().slice(0, 7)
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    const [facultyRes, pendingRes, payslipsRes] = await Promise.all([
      api.get('/admin/faculty-list'),
      api.get('/admin/pending-visits'),
      api.get('/admin/payslips')
    ]);

    setFacultyList(facultyRes.data || []);
    setPendingVisits(pendingRes.data || []);
    setPayslips(payslipsRes.data || []);

    if (!payslipForm.faculty_id && facultyRes.data?.[0]?._id) {
      setPayslipForm((prev) => ({ ...prev, faculty_id: facultyRes.data[0]._id }));
    }
  };

  useEffect(() => {
    loadDashboard().catch((err) => setError(err.response?.data?.message || 'Failed to load admin dashboard'));
  }, []);

  const handleFacultyChange = (event) => {
    setFacultyForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handlePayslipChange = (event) => {
    setPayslipForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleAddFaculty = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      await api.post('/admin/add-faculty', facultyForm);
      setFacultyForm(initialFacultyForm);
      setMessage('Faculty added successfully.');
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add faculty');
    }
  };

  const handleReview = async (visitId, action) => {
    setMessage('');
    setError('');

    try {
      await api.put(`/admin/${action}-visit`, { visitId });
      setMessage(`Visit ${action === 'approve' ? 'approved' : 'rejected'} successfully.`);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} visit`);
    }
  };

  const handleGeneratePayslip = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      await api.post('/admin/generate-payslip', payslipForm);
      setMessage('Payslip generated successfully.');
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate payslip');
    }
  };

  const handleDownloadPayslip = async (payslipId, month) => {
    setError('');

    try {
      const response = await api.get(`/admin/download-payslip/${payslipId}`, {
        responseType: 'blob'
      });

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `payslip-${month}.docx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download payslip');
    }
  };

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Admin Controls</p>
          <h2>Manage faculty, approvals, and monthly payouts</h2>
          <p className="hero-text">
            Faculty cannot sign up. You create their accounts, approve their visit requests, and generate the monthly
            `.docx` payslip with a strict `₹10,000` per approved visit and `₹30,000` monthly cap.
          </p>
        </div>
        <div className="stats-grid">
          <article className="metric-card">
            <span>Faculty Under You</span>
            <strong>{facultyList.length}</strong>
          </article>
          <article className="metric-card">
            <span>Pending Approvals</span>
            <strong>{pendingVisits.length}</strong>
          </article>
          <article className="metric-card">
            <span>Per Visit</span>
            <strong>{formatCurrency(10000)}</strong>
          </article>
          <article className="metric-card">
            <span>Monthly Cap</span>
            <strong>{formatCurrency(30000)}</strong>
          </article>
        </div>
      </section>

      {message && <p className="success banner">{message}</p>}
      {error && <p className="error banner">{error}</p>}

      <section className="split-grid">
        <div className="card">
          <h3>Add Faculty</h3>
          <form onSubmit={handleAddFaculty}>
            <label>Name</label>
            <input name="name" value={facultyForm.name} onChange={handleFacultyChange} required />

            <label>Email</label>
            <input type="email" name="email" value={facultyForm.email} onChange={handleFacultyChange} required />

            <label>Password</label>
            <input type="password" name="password" value={facultyForm.password} onChange={handleFacultyChange} required />

            <button type="submit">Add Faculty</button>
          </form>
        </div>

        <div className="card">
          <h3>Generate Monthly Payslip</h3>
          <form onSubmit={handleGeneratePayslip}>
            <label>Faculty</label>
            <select name="faculty_id" value={payslipForm.faculty_id} onChange={handlePayslipChange} required>
              <option value="">Select Faculty</option>
              {facultyList.map((faculty) => (
                <option key={faculty._id} value={faculty._id}>
                  {faculty.name} ({faculty.email})
                </option>
              ))}
            </select>

            <label>Month</label>
            <input type="month" name="month" value={payslipForm.month} onChange={handlePayslipChange} required />

            <button type="submit">Generate Payslip</button>
          </form>
        </div>
      </section>

      <section className="card">
        <h3>Faculty List</h3>
        {facultyList.length === 0 ? (
          <p className="muted">No faculty added yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {facultyList.map((faculty) => (
                  <tr key={faculty._id}>
                    <td>{faculty.name}</td>
                    <td>{faculty.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h3>Pending Visit Approvals</h3>
        {pendingVisits.length === 0 ? (
          <p className="muted">No pending visit requests.</p>
        ) : (
          <div className="review-stack">
            {pendingVisits.map((visit) => (
              <article key={visit._id} className="review-card">
                <div>
                  <p className="review-title">{visit.faculty_id?.name || 'Faculty'}</p>
                  <p className="muted">{visit.faculty_id?.email}</p>
                  <p className="muted">Visited on {new Date(visit.date).toLocaleDateString('en-GB')}</p>
                </div>
                <div className="action-row">
                  <button type="button" onClick={() => handleReview(visit._id, 'approve')}>
                    Approve
                  </button>
                  <button type="button" className="ghost-button" onClick={() => handleReview(visit._id, 'reject')}>
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h3>Generated Payslips</h3>
        {payslips.length === 0 ? (
          <p className="muted">No payslips generated yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Faculty</th>
                  <th>Month</th>
                  <th>Approved Visits Counted</th>
                  <th>Total Amount</th>
                  <th>Download</th>
                </tr>
              </thead>
              <tbody>
                {payslips.map((payslip) => (
                  <tr key={payslip._id}>
                    <td>{payslip.faculty_id?.name || '-'}</td>
                    <td>{monthLabel(payslip.month)}</td>
                    <td>{payslip.approved_visits}</td>
                    <td>{formatCurrency(payslip.total_amount)}</td>
                    <td>
                      <button type="button" className="link-button" onClick={() => handleDownloadPayslip(payslip._id, payslip.month)}>
                        Download .docx
                      </button>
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

export default AdminDashboard;
