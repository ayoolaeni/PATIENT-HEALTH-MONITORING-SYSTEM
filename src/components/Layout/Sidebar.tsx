import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  FileText, 
  Heart, 
  Droplet, 
  Thermometer,
  UserPlus,
  History,
  Lock
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const adminNavItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/test-ranges', icon: Settings, label: 'Manage Test Range' },
  { to: '/admin/users', icon: Users, label: 'View Registered Users' },
  { to: '/admin/input-reports', icon: FileText, label: 'Input Patient Reports' },
  { to: '/admin/reports/blood-pressure', icon: Heart, label: 'Blood Pressure Report' },
  { to: '/admin/reports/blood-sugar', icon: Droplet, label: 'Blood Sugar Report' },
  { to: '/admin/reports/temperature', icon: Thermometer, label: 'Body Temperature Report' },
  { to: '/admin/profile', icon: Users, label: 'Profile Management' },
  { to: '/admin/password', icon: Lock, label: 'Password Management' },
];

const userNavItems = [
  { to: '/user/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/user/family', icon: UserPlus, label: 'Membership Management' },
  { to: '/user/blood-pressure', icon: Heart, label: 'Blood Pressure History' },
  { to: '/user/blood-sugar', icon: Droplet, label: 'Blood Sugar History' },
  { to: '/user/temperature', icon: Thermometer, label: 'Body Temperature History' },
  { to: '/user/profile', icon: Users, label: 'Profile Page' },
  { to: '/user/password', icon: Lock, label: 'Password Management' },
];

export function Sidebar() {
  const { userProfile } = useAuth();
  const navItems = userProfile?.role === 'admin' ? adminNavItems : userNavItems;

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 border-r-2 border-sky-500'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}