import React from 'react';
import { Users } from 'lucide-react';

const AdminUsers = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center py-12">
        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Admin Users</h2>
        <p className="text-gray-600">User management coming soon</p>
      </div>
    </div>
  );
};

export default AdminUsers;
