import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaCamera, FaUpload, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ImageUploader = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [description, setDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    const formData = new FormData();
    formData.append('image', image);
    formData.append('description', description);

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/image-diagnosis', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setAnalysis(response.data.analysis);
      toast.success('Image analyzed successfully!');
    } catch (error) {
      toast.error('Failed to analyze image');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white flex items-center">
          <FaCamera className="mr-2 text-blue-500" />
          AI Image Diagnosis (Basic)
        </h2>

        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg flex items-start">
          <FaExclamationTriangle className="text-yellow-600 dark:text-yellow-400 mt-1 mr-3 flex-shrink-0" />
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            This is a basic image analysis tool and should not be used for final diagnosis. 
            Always consult a healthcare professional for proper medical evaluation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Upload Section */}
          <div>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
              <input
                type="file"
                id="image-upload"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
              
              <label
                htmlFor="image-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                {preview ? (
                  <img src={preview} alt="Preview" className="max-h-48 mb-4 rounded" />
                ) : (
                  <>
                    <FaCamera className="text-4xl text-gray-400 mb-2" />
                    <p className="text-gray-600 dark:text-gray-300">Click to upload an image</p>
                  </>
                )}
              </label>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you're seeing (e.g., red rash on arm, itchy, started 2 days ago)"
                className="w-full p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                rows="3"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading || !image}
              className="mt-4 w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <FaUpload className="mr-2" />
                  Analyze Image
                </>
              )}
            </button>
          </div>

          {/* Analysis Results */}
          <div>
            {analysis && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg h-full"
              >
                <h3 className="font-semibold mb-3 dark:text-white">Analysis Results</h3>
                <div className="prose dark:prose-invert max-w-none">
                  {analysis.split('\n').map((paragraph, idx) => (
                    <p key={idx} className="text-sm mb-2 dark:text-gray-300">{paragraph}</p>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;