import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Topbar from '../components/Topbar';

function StudentDashboard() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const registrationSet = useMemo(() => {
    return new Set(registrations.map((item) => item.event_id));
  }, [registrations]);

  const loadData = async () => {
    try {
      const [eventsRes, registrationsRes] = await Promise.all([
        api.get('/events'),
        api.get('/events/student/my-registrations/list'),
      ]);
      setEvents(eventsRes.data);
      setRegistrations(registrationsRes.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to fetch student dashboard');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const registerForEvent = async (eventId) => {
    setError('');
    setMessage('');

    try {
      await api.post(`/events/${eventId}/register`);
      setMessage('Registered successfully');
      loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="dashboard-wrap">
      <Topbar title="Student Dashboard" />

      {error && <p className="error-text page-message">{error}</p>}
      {message && <p className="success-text page-message">{message}</p>}

      <section className="student-grid">
        {events.map((eventItem) => {
          const isRegistered = registrationSet.has(eventItem.id);
          const isFull = Number(eventItem.participant_count) >= Number(eventItem.capacity);

          return (
            <article key={eventItem.id} className="event-card">
              <div>
                <h3>{eventItem.title}</h3>
                <p>{eventItem.description}</p>
              </div>
              <ul>
                <li>
                  <strong>Location:</strong> {eventItem.location}
                </li>
                <li>
                  <strong>Date:</strong> {new Date(eventItem.event_date).toLocaleString()}
                </li>
                <li>
                  <strong>Seats:</strong> {eventItem.participant_count}/{eventItem.capacity}
                </li>
              </ul>
              <button
                className="btn"
                onClick={() => registerForEvent(eventItem.id)}
                disabled={isRegistered || isFull}
              >
                {isRegistered ? 'Already Registered' : isFull ? 'Event Full' : 'Register'}
              </button>
            </article>
          );
        })}
      </section>

      <section className="panel">
        <h2>My Registrations</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Location</th>
                <th>Event Date</th>
                <th>Registered At</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((row) => (
                <tr key={row.participant_id}>
                  <td>{row.title}</td>
                  <td>{row.location}</td>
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

export default StudentDashboard;
