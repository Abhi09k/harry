import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaQuestion, FaExclamationTriangle } from 'react-icons/fa';
import { symptomAPI } from '../../services/api';
import toast from 'react-hot-toast';

const SymptomInput = ({ onEmergencyDetected }) => {
  const [symptoms, setSymptoms] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState([]);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!symptoms.trim()) {
      toast.error('Please describe your symptoms');
      return;
    }

    setLoading(true);
    setAnalysis(null);
    
    try {
      // Prepare data object - only send age and gender if they have values
      const data = {
        symptoms: symptoms.trim()
      };
      
      // Only add age if it's a valid number
      if (age && !isNaN(age) && age > 0) {
        data.age = parseInt(age);
      }
      
      // Only add gender if it's selected
      if (gender) {
        data.gender = gender;
      }
      
      console.log('Sending data:', data);
      
      // Call backend API
      const response = await symptomAPI.analyze(data);
      
      console.log('Response:', response.data);
      
      const analysisData = response.data.analysis;
      setAnalysis(analysisData);
      
      // Extract follow-up questions from analysis (simple parsing)
      const questions = extractFollowUpQuestions(analysisData);
      setFollowUpQuestions(questions);
      
      // Check for emergency
      if (response.data.emergency) {
        onEmergencyDetected(response.data.emergency.message);
      }
      
      toast.success('Symptoms analyzed successfully!');
      
    } catch (error) {
      console.error('Symptom analysis error details:', error);
      console.error('Error response:', error.response?.data);
      
      // Show specific error message
      if (error.response?.data?.details) {
        const errorMsg = error.response.data.details.map(d => d.msg).join(', ');
        toast.error(`Validation error: ${errorMsg}`);
      } else if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error('Failed to analyze symptoms. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper function to extract follow-up questions from analysis text
  const extractFollowUpQuestions = (text) => {
    if (!text) return [];
    
    const lines = text.split('\n');
    const questions = [];
    
    for (const line of lines) {
      if (line.includes('?') && line.length > 10) {
        questions.push(line.trim());
      }
      if (questions.length >= 3) break;
    }
    
    return questions;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
          <FaSearch className="mr-2 text-blue-500" />
          AI Symptom Checker
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Describe your symptoms
            </label>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Example: I have a fever of 101°F, headache, and body pain for 2 days"
              className="w-full p-4 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              rows="4"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Age (optional)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Enter your age"
                min="0"
                max="120"
                className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Gender (optional)
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading || !symptoms.trim()}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center w-full md:w-auto"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Analyzing...
              </div>
            ) : (
              <>
                <FaSearch className="mr-2" />
                Analyze Symptoms
              </>
            )}
          </button>
        </form>

        {followUpQuestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
          >
            <h3 className="font-semibold mb-3 flex items-center dark:text-white">
              <FaQuestion className="mr-2 text-blue-500" />
              Follow-up Questions
            </h3>
            <ul className="space-y-2">
              {followUpQuestions.map((question, index) => (
                <li key={index} className="text-gray-700 dark:text-gray-300 text-sm">
                  {index + 1}. {question}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <h3 className="text-xl font-semibold mb-3 dark:text-white">Analysis Results</h3>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="prose dark:prose-invert max-w-none">
                {analysis.split('\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-2 dark:text-gray-200">{paragraph}</p>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SymptomInput;