import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaMicrophone, FaPaperPlane, FaStop } from 'react-icons/fa';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { chatAPI } from '../../services/api'; // Import API
import Message from './Message';
import toast from 'react-hot-toast';

const ChatInterface = ({ chatHistory, setChatHistory, onEmergencyDetected }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const messagesEndRef = useRef(null);
  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { 
      role: 'user', 
      content: input, 
      timestamp: new Date() 
    };
    
    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);
    localStorage.setItem('chatHistory', JSON.stringify(updatedHistory));
    
    setInput('');
    setLoading(true);

    try {
      // Call backend API
      const response = await chatAPI.sendMessage(input, sessionId);
      
      // Check for emergency from backend
      if (response.data.emergency) {
        onEmergencyDetected(response.data.emergency.message);
      }
      
      const aiMessage = { 
        role: 'assistant', 
        content: response.data.response,
        timestamp: new Date(response.data.timestamp)
      };
      
      const newHistory = [...updatedHistory, aiMessage];
      setChatHistory(newHistory);
      localStorage.setItem('chatHistory', JSON.stringify(newHistory));
      
    } catch (error) {
      console.error('Chat error:', error);
      toast.error(error.message || 'Failed to get response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Rest of the component remains the same...

  const handleVoiceInput = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (!browserSupportsSpeechRecognition) {
    console.log('Browser doesn\'t support speech recognition.');
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white dark:bg-gray-800 rounded-lg shadow-xl">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-10">
            <h3 className="text-xl font-semibold mb-2">Welcome to AI Doctor Chat</h3>
            <p>Ask me any health-related questions. For example:</p>
            <div className="mt-4 space-y-2">
              <p className="text-blue-500">"Why do I have headaches?"</p>
              <p className="text-blue-500">"What are symptoms of dengue?"</p>
              <p className="text-blue-500">"How to reduce fever?"</p>
            </div>
          </div>
        ) : (
          chatHistory.map((msg, index) => (
            <Message key={index} message={msg} />
          ))
        )}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t dark:border-gray-700 p-4">
        <div className="flex items-center space-x-2">
          {browserSupportsSpeechRecognition && (
            <button
              onClick={handleVoiceInput}
              className={`p-3 rounded-full ${
                listening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              {listening ? <FaStop /> : <FaMicrophone />}
            </button>
          )}
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your symptoms or question..."
            className="flex-1 p-3 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
          
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;