import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaSearch, FaPills, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import toast from 'react-hot-toast';

const MedicineInfo = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [medicineInfo, setMedicineInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/medicine/${encodeURIComponent(searchTerm)}`);
      setMedicineInfo(response.data.info);
      
      // Save to recent searches
      const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
      setRecentSearches(updated);
      
      toast.success('Medicine information retrieved!');
    } catch (error) {
      toast.error('Failed to fetch medicine information');
    } finally {
      setLoading(false);
    }
  };

  const parseMedicineInfo = (info) => {
    // Simple parsing - in production you'd want better parsing
    const sections = {
      uses: info.match(/Uses?:?(.*?)(?=Dosage:|Side Effects:|Warnings:|Drug Interactions:|$)/is),
      dosage: info.match(/Dosage:?(.*?)(?=Side Effects:|Warnings:|Drug Interactions:|$)/is),
      sideEffects: info.match(/Side Effects?:?(.*?)(?=Warnings:|Drug Interactions:|$)/is),
      warnings: info.match(/Warnings?:?(.*?)(?=Drug Interactions:|$)/is),
      interactions: info.match(/Drug Interactions?:?(.*?)$/is)
    };
    
    return sections;
  };

  const sections = medicineInfo ? parseMedicineInfo(medicineInfo) : {};

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
          <FaPills className="mr-2 text-blue-500" />
          Medicine Information Search
        </h2>
        
        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter medicine name (e.g., Paracetamol, Ibuprofen)"
              className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
            
            <button
              type="submit"
              disabled={loading || !searchTerm.trim()}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <FaSearch className="mr-2" />
                  Search
                </>
              )}
            </button>
          </div>
        </form>

        {recentSearches.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Recent Searches:</h3>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => setSearchTerm(search)}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  {search}
                </button>
              ))}
            </div>
          </div>
        )}

        {medicineInfo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex items-start">
              <FaInfoCircle className="text-blue-500 mt-1 mr-3 flex-shrink-0" />
              <p className="text-sm text-blue-800 dark:text-blue-200">
                This information is for reference only. Always consult your doctor or pharmacist before taking any medication.
              </p>
            </div>

            {sections.uses && (
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold text-lg mb-2 dark:text-white">Uses</h3>
                <p className="text-gray-700 dark:text-gray-300">{sections.uses[1].trim()}</p>
              </div>
            )}

            {sections.dosage && (
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-semibold text-lg mb-2 dark:text-white">Dosage</h3>
                <p className="text-gray-700 dark:text-gray-300">{sections.dosage[1].trim()}</p>
              </div>
            )}

            {sections.sideEffects && (
              <div className="border-l-4 border-yellow-500 pl-4">
                <h3 className="font-semibold text-lg mb-2 dark:text-white">Side Effects</h3>
                <p className="text-gray-700 dark:text-gray-300">{sections.sideEffects[1].trim()}</p>
              </div>
            )}

            {sections.warnings && (
              <div className="border-l-4 border-red-500 pl-4">
                <h3 className="font-semibold text-lg mb-2 dark:text-white flex items-center">
                  <FaExclamationTriangle className="mr-2 text-red-500" />
                  Warnings
                </h3>
                <p className="text-gray-700 dark:text-gray-300">{sections.warnings[1].trim()}</p>
              </div>
            )}

            {sections.interactions && (
              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-semibold text-lg mb-2 dark:text-white">Drug Interactions</h3>
                <p className="text-gray-700 dark:text-gray-300">{sections.interactions[1].trim()}</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MedicineInfo;