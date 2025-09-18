import { FiGrid, FiBarChart2, FiSettings, FiBell, FiMoon } from 'react-icons/fi';
import './Sidebar.css';

const navItems = [
  { icon: <FiGrid />, label: 'Dashboard', active: true },
  { icon: <FiBarChart2 />, label: 'Analytics', active: false },
  { icon: <FiBell />, label: 'Notifications', active: false },
  { icon: <FiSettings />, label: 'Settings', active: false },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__logo">Apexify</div>
      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`sidebar__nav-item ${item.active ? 'sidebar__nav-item--active' : ''}`}
            type="button"
          >
            <span className="sidebar__icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar__footer">
        <button type="button" className="sidebar__darkmode">
          <FiMoon />
          <span>Dark Mode</span>
        </button>
        <div className="sidebar__agent">
          <span className="sidebar__agent-label">Connected Agent</span>
          <span className="sidebar__agent-id">{import.meta.env.VITE_ELEVENLABS_AGENT_ID ?? 'agent_5701k5f1bymae7ysh9pdwaj0a40h'}</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
