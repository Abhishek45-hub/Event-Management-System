import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import Topbar from '../components/Topbar';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  title: '',
  description: '',
  location: '',
  event_date: '',
  capacity: 10,
};

function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [stats, setStats] = useState({ totalEvents: 0, totalStudents: 0, totalRegistrations: 0 });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const participantCountByEvent = useMemo(() => {
    return participants.reduce((accumulator, row) => {
      accumulator[row.event_id] = (accumulator[row.event_id] || 0) + 1;
      return accumulator;
    }, {});
  }, [participants]);

  const handleForbidden = (requestError) => {
    if (requestError.response?.status === 403) {
      logout();
      navigate('/login');
      return true;
    }
    return false;
  };

  const loadDashboardData = async () => {
    try {
      const [eventsRes, participantsRes, statsRes] = await Promise.all([
        api.get('/events'),
        api.get('/admin/participants'),
        api.get('/admin/dashboard-stats'),
      ]);
      setEvents(eventsRes.data);
      setParticipants(participantsRes.data);
      setStats(statsRes.data);
    } catch (requestError) {
      if (handleForbidden(requestError)) {
        return;
      }
      setError(requestError.response?.data?.message || 'Failed to load dashboard');
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, form);
        setMessage('Event updated successfully');
      } else {
        await api.post('/events', form);
        setMessage('Event created successfully');
      }
      resetForm();
      loadDashboardData();
    } catch (requestError) {
      if (handleForbidden(requestError)) {
        return;
      }
      setError(requestError.response?.data?.message || 'Failed to save event');
    }
  };

  const handleEdit = (eventItem) => {
    const normalizedDate = eventItem.event_date?.slice(0, 16) || '';
    setForm({
      title: eventItem.title,
      description: eventItem.description,
      location: eventItem.location,
      event_date: normalizedDate,
      capacity: eventItem.capacity,
    });
    setEditingId(eventItem.id);
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');

    try {
      await api.delete(`/events/${id}`);
      setMessage('Event deleted successfully');
      if (editingId === id) {
        resetForm();
      }
      loadDashboardData();
    } catch (requestError) {
      if (handleForbidden(requestError)) {
        return;
      }
      setError(requestError.response?.data?.message || 'Failed to delete event');
    }
  };

  return (
    <div className="dashboard-wrap">
      <Topbar title="Admin Dashboard" />

      <section className="stats-grid">
        <article className="stat-card">
          <p>Total Events</p>
          <h3>{stats.totalEvents}</h3>
        </article>
        <article className="stat-card">
          <p>Total Students</p>
          <h3>{stats.totalStudents}</h3>
        </article>
        <article className="stat-card">
          <p>Total Registrations</p>
          <h3>{stats.totalRegistrations}</h3>
        </article>
      </section>

      <section className="admin-grid">
        <article className="panel">
          <h2>{editingId ? 'Edit Event' : 'Create Event'}</h2>
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Title
              <input name="title" value={form.title} onChange={handleChange} required />
            </label>
            <label>
              Description
              <textarea name="description" value={form.description} onChange={handleChange} required />
            </label>
            <label>
              Location
              <input name="location" value={form.location} onChange={handleChange} required />
            </label>
            <label>
              Date & Time
              <input
                type="datetime-local"
                name="event_date"
                value={form.event_date}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Capacity
              <input
                type="number"
                min="1"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                required
              />
            </label>
            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}
            <div className="inline-actions">
              <button type="submit" className="btn">
                {editingId ? 'Update Event' : 'Create Event'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </article>

        <article className="panel">
          <h2>Manage Events</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Participants</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((eventItem) => (
                  <tr key={eventItem.id}>
                    <td>{eventItem.title}</td>
                    <td>{new Date(eventItem.event_date).toLocaleString()}</td>
                    <td>{eventItem.location}</td>
                    <td>{participantCountByEvent[eventItem.id] || 0}</td>
                    <td className="inline-actions">
                      <button className="btn btn-small" onClick={() => handleEdit(eventItem)}>
                        Edit
                      </button>
                      <button className="btn btn-small danger" onClick={() => handleDelete(eventItem.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      <section className="panel">
        <h2>Participants List</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Event</th>
                <th>Event Date</th>
                <th>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((row) => (
                <tr key={row.id}>
                  <td>{row.student_name}</td>
                  <td>{row.email}</td>
                  <td>{row.event_title}</td>
                  <td>{new Date(row.event_date).toLocaleString()}</td>
                  <td>{new Date(row.registered_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
