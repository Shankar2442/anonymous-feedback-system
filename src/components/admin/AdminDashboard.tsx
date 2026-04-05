import { useState } from 'react';
import { Navbar } from '../Navbar';
import { UserManagement } from './UserManagement';
import { TermManagement } from './TermManagement';
import { SubjectManagement } from './SubjectManagement';
import { FeedbackReports } from './FeedbackReports';
import { AdminOverview } from './AdminOverview';

type AdminTab = 'overview' | 'users' | 'terms' | 'subjects' | 'feedback';

const tabs: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'users', label: 'User Management', icon: '👥' },
  { id: 'terms', label: 'Term Management', icon: '📅' },
  { id: 'subjects', label: 'Subject Management', icon: '📚' },
  { id: 'feedback', label: 'Feedback Reports', icon: '💬' },
];

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Admin Dashboard" subtitle="Student Feedback System" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 overflow-x-auto">
          <nav className="flex min-w-max">
            {tabs.map((tab, i) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                } ${i === 0 ? 'rounded-tl-xl' : ''}`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && <AdminOverview />}
        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'terms' && <TermManagement />}
        {activeTab === 'subjects' && <SubjectManagement />}
        {activeTab === 'feedback' && <FeedbackReports />}
      </div>
    </div>
  );
};
