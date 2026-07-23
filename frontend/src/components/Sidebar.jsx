import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  admin: [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/students', label: 'Students', icon: '👨‍🎓' },
    { to: '/attendance', label: 'Attendance', icon: '📅' },
    { to: '/academics', label: 'Academics', icon: '📚' },
    { to: '/marks', label: 'Marks', icon: '📝' },
    { to: '/fees', label: 'Fees', icon: '💰' },
    { to: '/notices', label: 'Notices', icon: '📢' },
  ],
  faculty: [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/attendance', label: 'Attendance', icon: '📅' },
    { to: '/marks', label: 'Marks', icon: '📝' },
    { to: '/notices', label: 'Notices', icon: '📢' },
  ],
  student: [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/my-attendance', label: 'My Attendance', icon: '📅' },
    { to: '/my-marks', label: 'My Marks', icon: '📝' },
    { to: '/my-timetable', label: 'My Timetable', icon: '🗓️' },
    { to: '/my-fees', label: 'My Fees', icon: '💰' },
    { to: '/notices', label: 'Notices', icon: '📢' },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = navItems[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 flex h-full w-64 flex-col bg-indigo-900 text-white shadow-xl">
      <div className="border-b border-indigo-700 p-6">
        <h1 className="text-xl font-bold">Smart Campus</h1>
        <p className="mt-1 text-sm text-indigo-200 capitalize">{user?.role} Portal</p>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                isActive ? 'bg-indigo-700 text-white' : 'text-indigo-100 hover:bg-indigo-800'
              }`
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-indigo-700 p-4">
        <div className="mb-3 px-2">
          <p className="font-medium">{user?.name}</p>
          <p className="text-xs text-indigo-300">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full rounded-lg bg-indigo-700 px-4 py-2 text-sm font-medium hover:bg-indigo-600"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
