import { NavLink } from 'react-router-dom';
import { Icon } from '../components/ui';

const NAV_ITEMS = [
  { path: '/', icon: 'dashboard', label: 'Dashboard' },
  { path: '/projects', icon: 'projects', label: 'Projects' },
  {path: '/projects', icon: 'projects', label: 'Ashen heaven'},
  {path:'/new-project',icon:'projects', label:'+ New Project'}
];

function Sidebar() {
  return (
    <nav className="w-52 flex-shrink-0 flex flex-col border-r border-[#1f1f24] bg-[#0a0a0c]">
      <div className="px-5 py-4 border-b border-[#1f1f24]">
        <span className="font-mono text-sm font-semibold tracking-tight text-zinc-100">DevDesk</span>
        <span className="font-mono text-[9px] text-zinc-600 ml-2 tracking-widest uppercase">v0.1</span>
      </div>
      <div className="flex-1 py-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-4 py-2 mx-2 rounded text-xs transition-all ${
                isActive
                  ? 'bg-[#18181b] text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#141417]'
              }`
            }
          >
            <Icon name={item.icon} size={14} />
            <span className="font-mono tracking-wide">{item.label}</span>
          </NavLink>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-[#1f1f24]">
        <p className="font-mono text-[9px] text-zinc-700 tracking-widest uppercase">No active session</p>
      </div>
    </nav>
  );
}

export default Sidebar;
