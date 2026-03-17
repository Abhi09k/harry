import React from 'react';
import { 
  FaComments, FaSearch, FaFileMedical, FaPills, 
  FaCamera, FaCalculator, FaHeartbeat, FaTint, 
  FaChartLine, FaExclamationTriangle 
} from 'react-icons/fa';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'chat', icon: FaComments, label: 'AI Chat' },
    { id: 'symptom-checker', icon: FaSearch, label: 'Symptom Checker' },
    { id: 'report-analyzer', icon: FaFileMedical, label: 'Report Analyzer' },
    { id: 'medicine-search', icon: FaPills, label: 'Medicine Info' },
    { id: 'image-diagnosis', icon: FaCamera, label: 'Image Analysis' },
    { id: 'bmi', icon: FaCalculator, label: 'BMI' },
    { id: 'calories', icon: FaHeartbeat, label: 'Calories' },
    { id: 'water', icon: FaTint, label: 'Water Intake' },
    { id: 'tracker', icon: FaChartLine, label: 'Health Tracker' }
  ];

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 shadow-lg h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <nav className="p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 mb-2 rounded-lg transition-all ${
                activeTab === item.id
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700'
              }`}
            >
              <Icon className="text-lg" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
        
        <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2 px-4 py-2 text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <FaExclamationTriangle />
            <span className="text-xs">Emergency?<br/>Call 911</span>
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;