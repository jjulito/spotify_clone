import { Home, Search, Library, Plus, Heart } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';


const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Search, label: 'Search', path: '/search' },
    { icon: Library, label: 'Your Library', path: '/library' },
  ];

  return (
    <div className="sidebar">
      <div className="logo">Spotify Clone</div>

      <nav className="navigation">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <item.icon size={24} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="playlist-header" onClick={() => navigate('/library')}>
        <Plus size={20} />
        <span>Create Playlist</span>
      </div>
      <Link
        to="/liked-songs"
        className={`playlist-item ${location.pathname === '/liked-songs' ? 'active' : ''}`}
      >
        <Heart size={20} />
        <span>Liked Songs</span>
      </Link>
    </div>
  );
};

export default Sidebar;