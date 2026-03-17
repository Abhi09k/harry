import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaFilePdf, FaImage, FaUpload, FaFileMedical } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ReportUploader = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      
      // Create preview for images
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setPreview(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('report', file);

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/report-analyzer', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setAnalysis(response.data.analysis);
      toast.success('Report analyzed successfully!');
    } catch (error) {
      toast.error('Failed to analyze report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
          <FaFileMedical className="mr-2 text-blue-500" />
          Medical Report Analyzer
        </h2>
        
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".pdf,image/*"
            onChange={handleFileChange}
          />
          
          <label
            htmlFor="file-upload"
            className="cursor-pointer flex flex-col items-center"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-64 mb-4 rounded" />
            ) : (
              <div className="mb-4">
                {file ? (
                  file.type === 'application/pdf' ? (
                    <FaFilePdf className="text-6xl text-red-500" />
                  ) : (
                    <FaImage className="text-6xl text-blue-500" />
                  )
                ) : (
                  <FaUpload className="text-6xl text-gray-400" />
                )}
              </div>
            )}
            
            <p className="text-gray-600 dark:text-gray-300 mb-2">
              {file ? file.name : 'Click to upload or drag and drop'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Supported formats: PDF, PNG, JPG, JPEG
            </p>
          </label>
        </div>

        {file && (
          <div className="mt-6">
            <button
              onClick={handleUpload}
              disabled={loading}
              className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <FaUpload className="mr-2" />
                  Analyze Report
                </>
              )}
            </button>
          </div>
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

export default ReportUploader;