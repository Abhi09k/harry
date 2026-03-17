import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

// Auth Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import VerifyEmail from './components/Auth/VerifyEmail';
import PrivateRoute from './components/Auth/PrivateRoute';

// Admin Components
import AdminDashboard from './components/Admin/AdminDashboard';
import UserManagement from './components/Admin/UserManagement';

// User Components
import UserProfile from './components/Profile/UserProfile';

// Main Dashboard Components
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import ChatInterface from './components/Chat/ChatInterface';
import SymptomInput from './components/SymptomChecker/SymptomInput';
import ReportUploader from './components/ReportAnalyzer/ReportUploader';
import MedicineInfo from './components/MedicineSearch/MedicineInfo';
import ImageUploader from './components/ImageDiagnosis/ImageUploader';
import BMICalculator from './components/HealthCalculators/BMICalculator';
import CalorieCalculator from './components/HealthCalculators/CalorieCalculator';
import WaterCalculator from './components/HealthCalculators/WaterCalculator';
import TrackerDashboard from './components/HealthTracker/TrackerDashboard';
import EmergencyBanner from './components/EmergencyAlert/EmergencyBanner';
import Disclaimer from './components/Disclaimer/Disclaimer';


// ---------- Main Dashboard Component ----------
function MainApp() {
  const [activeTab, setActiveTab] = useState('chat');
  const [darkMode, setDarkMode] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const { user } = useAuth();

  // Load chat history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) setChatHistory(JSON.parse(savedHistory));
  }, []);

  // Optional: persist dark mode
  useEffect(() => {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode) setDarkMode(JSON.parse(savedMode));
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Map activeTab to component
  const tabComponents = {
    chat: <ChatInterface chatHistory={chatHistory} setChatHistory={setChatHistory} onEmergencyDetected={setEmergencyAlert} />,
    'symptom-checker': <SymptomInput onEmergencyDetected={setEmergencyAlert} />,
    'report-analyzer': <ReportUploader />,
    'medicine-search': <MedicineInfo />,
    'image-diagnosis': <ImageUploader />,
    bmi: <BMICalculator />,
    calories: <CalorieCalculator />,
    water: <WaterCalculator />,
    tracker: <TrackerDashboard />,
  };

  const renderContent = tabComponents[activeTab] || <ChatInterface chatHistory={chatHistory} setChatHistory={setChatHistory} onEmergencyDetected={setEmergencyAlert} />;

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-white'}`}>
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} activeTab={activeTab} user={user} />
      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex-1 p-6">
          <AnimatePresence mode="wait">
            {emergencyAlert && (
              <EmergencyBanner message={emergencyAlert} onDismiss={() => setEmergencyAlert(null)} />
            )}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto"
            >
              {renderContent}
            </motion.div>
          </AnimatePresence>
          <Disclaimer />
        </main>
      </div>
    </div>
  );
}

// ---------- Root App Component ----------
function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { background: '#363636', color: '#fff' },
            success: { duration: 3000, iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { duration: 4000, iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />

        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />

          {/* Protected User Routes */}
          <Route path="/dashboard/*" element={<PrivateRoute><MainApp /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><UserProfile /></PrivateRoute>} />

          {/* Protected Admin Routes */}
          <Route path="/admin/dashboard" element={<PrivateRoute adminOnly={true}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/users" element={<PrivateRoute adminOnly={true}><UserManagement /></PrivateRoute>} />

          {/* Redirect root and unknown paths */}
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;