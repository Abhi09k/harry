import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaUsers, FaFileMedical, FaComments, FaChartLine, 
  FaUserCheck, FaUserClock, FaCalendarCheck, FaExclamationTriangle 
} from 'react-icons/fa';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, analyticsRes] = await Promise.all([
        axios.get(`${process.env.REACT_APP_API_URL}/admin/dashboard`),
        axios.get(`${process.env.REACT_APP_API_URL}/admin/analytics?days=${timeRange}`)
      ]);

      setStats(statsRes.data.stats);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: FaUsers,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Active Today',
      value: stats?.activeToday || 0,
      icon: FaUserCheck,
      color: 'bg-green-500',
      change: '+5%'
    },
    {
      title: 'New Today',
      value: stats?.newUsersToday || 0,
      icon: FaUserClock,
      color: 'bg-purple-500',
      change: '+2'
    },
    {
      title: 'Total Reports',
      value: stats?.totalReports || 0,
      icon: FaFileMedical,
      color: 'bg-orange-500',
      change: '+8%'
    },
    {
      title: 'Total Chats',
      value: stats?.totalChats || 0,
      icon: FaComments,
      color: 'bg-pink-500',
      change: '+15%'
    },
    {
      title: 'Pending Verifications',
      value: stats?.pendingVerifications || 0,
      icon: FaCalendarCheck,
      color: 'bg-yellow-500',
      change: '-3'
    }
  ];

  // Chart data
  const userChartData = {
    labels: analytics?.userRegistrations?.map(item => item._id) || [],
    datasets: [
      {
        label: 'New Users',
        data: analytics?.userRegistrations?.map(item => item.count) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4
      }
    ]
  };

  const activityChartData = {
    labels: analytics?.chatUsage?.map(item => item._id) || [],
    datasets: [
      {
        label: 'Chats',
        data: analytics?.chatUsage?.map(item => item.count) || [],
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4
      },
      {
        label: 'Reports',
        data: analytics?.reportUploads?.map(item => item.count) || [],
        borderColor: 'rgb(245, 158, 11)',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.4
      }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back, {user?.name}
          </p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {stat.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-green-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="text-white text-xl" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Registration Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            User Registrations
          </h3>
          <Line data={userChartData} options={{
            responsive: true,
            plugins: {
              legend: {
                display: false
              }
            }
          }} />
        </motion.div>

        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Platform Activity
          </h3>
          <Line data={activityChartData} options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'top'
              }
            }
          }} />
        </motion.div>
      </div>

      {/* Top Medicines */}
      {analytics?.topMedicines?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Top Searched Medicines
          </h3>
          <div className="space-y-3">
            {analytics.topMedicines.map((medicine, index) => (
              <div key={medicine._id} className="flex items-center">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-8">
                  #{index + 1}
                </span>
                <span className="flex-1 text-gray-900 dark:text-white">
                  {medicine._id}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {medicine.count} searches
                </span>
                <div className="w-24 ml-4">
                  <div className="bg-blue-100 dark:bg-blue-900/20 h-2 rounded-full">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ 
                        width: `${(medicine.count / analytics.topMedicines[0].count) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
            <FaUsers className="text-blue-500 text-2xl mx-auto mb-2" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Manage Users</span>
          </button>
          <button className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors">
            <FaFileMedical className="text-green-500 text-2xl mx-auto mb-2" />
            <span className="text-sm text-gray-700 dark:text-gray-300">View Reports</span>
          </button>
          <button className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors">
            <FaComments className="text-purple-500 text-2xl mx-auto mb-2" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Chat Logs</span>
          </button>
          <button className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors">
            <FaChartLine className="text-orange-500 text-2xl mx-auto mb-2" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Analytics</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;