import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Topbar({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Event Management System</p>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">
        <p className="welcome">{user?.name}</p>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Topbar;
