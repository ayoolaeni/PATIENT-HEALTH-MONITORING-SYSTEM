import React from 'react';
import { LogOut, User, Activity } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const { userProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-sky-500 p-2 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Femoroj Health</h1>
              <p className="text-sm text-gray-500">Monitoring System</p>
            </div>
          </div>
          
          {userProfile && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-gray-400" />
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-700 block">
                    {userProfile.full_name}
                  </span>
                  <span className="text-xs text-gray-500">
                    ID: {userProfile.user_id}
                  </span>
                </div>
                <span className="px-2 py-1 text-xs font-medium bg-sky-100 text-sky-700 rounded-full">
                  {userProfile.role}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}