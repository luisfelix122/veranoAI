import React, { useState } from 'react';
import UserManagement from './admin/UserManagement';
import ResourceManagement from './admin/ResourceManagement';
import PromotionsManagement from './admin/PromotionsManagement';
import Reports from './admin/Reports';

type Tab = 'users' | 'resources' | 'promotions' | 'reports';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('resources');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UserManagement />;
      case 'resources':
        return <ResourceManagement />;
      case 'promotions':
        return <PromotionsManagement />;
      case 'reports':
        return <Reports />;
      default:
        return null;
    }
  };
  
  const TabButton = ({ tabName, label }: { tabName: Tab, label: string }) => (
      <button
        onClick={() => setActiveTab(tabName)}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
          activeTab === tabName
            ? 'bg-primary text-white shadow'
            : 'bg-white text-gray-600 hover:bg-gray-100'
        }`}
      >
        {label}
      </button>
  );

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h2 className="text-3xl font-bold mb-6">Panel de Administrador</h2>
      <div className="mb-6 bg-neutral p-2 rounded-lg flex space-x-2">
        <TabButton tabName="resources" label="Gestionar Recursos" />
        <TabButton tabName="users" label="Gestionar Usuarios" />
        <TabButton tabName="promotions" label="Gestionar Promociones" />
        <TabButton tabName="reports" label="Reportes" />
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AdminDashboard;
