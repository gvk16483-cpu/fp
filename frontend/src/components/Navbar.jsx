import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar shell-card">
      <div>
        <p className="eyebrow">Professor of Practice Portal</p>
        <h1>{user?.role === 'admin' ? 'Admin Dashboard' : 'Faculty Dashboard'}</h1>
      </div>
      <nav>
        {user?.role === 'admin' && <Link to="/admin">Dashboard</Link>}
        {user?.role === 'faculty' && <Link to="/faculty">Dashboard</Link>}
        <button onClick={handleLogout}>Logout</button>
      </nav>
    </header>
  );
};

export default Navbar;
