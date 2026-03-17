const Tesseract = require('tesseract.js');
const pdf = require('pdf-parse');
const fs = require('fs');
const path = require('path');

const extractTextFromFile = async (filePath) => {
  const fileExt = path.extname(filePath).toLowerCase();
  const fileBuffer = fs.readFileSync(filePath);
  
  try {
    // Handle different file types
    if (fileExt === '.pdf') {
      // Extract text from PDF
      const data = await pdf(fileBuffer);
      return data.text;
      
    } else if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff'].includes(fileExt)) {
      // Extract text from image using OCR
      const { data: { text } } = await Tesseract.recognize(
        filePath,
        'eng',
        {
          logger: m => console.log(m) // Optional: log progress
        }
      );
      return text;
      
    } else if (fileExt === '.txt') {
      // Read text file directly
      return fileBuffer.toString('utf-8');
      
    } else if (['.doc', '.docx'].includes(fileExt)) {
      // For Word documents, you'd need additional libraries
      // This is a placeholder - consider using mammoth.js or similar
      return 'Word document processing not implemented. Please convert to PDF or text.';
      
    } else {
      throw new Error(`Unsupported file type: ${fileExt}`);
    }
  } catch (error) {
    console.error('Text extraction error:', error);
    throw new Error(`Failed to extract text: ${error.message}`);
  }
};

const extractStructuredData = (text) => {
  // Simple structure extraction for lab results
  const lines = text.split('\n');
  const results = [];
  
  // Common lab test patterns
  const testPatterns = [
    /(hemoglobin|hgb|hb).*?(\d+\.?\d*)/i,
    /(wbc|white blood).*?(\d+\.?\d*)/i,
    /(rbc|red blood).*?(\d+\.?\d*)/i,
    /(platelet|plt).*?(\d+\.?\d*)/i,
    /(glucose|blood sugar).*?(\d+\.?\d*)/i,
    /(cholesterol|ldl|hdl).*?(\d+\.?\d*)/i
  ];
  
  lines.forEach(line => {
    for (const pattern of testPatterns) {
      const match = line.match(pattern);
      if (match) {
        results.push({
          test: match[1],
          value: parseFloat(match[2]),
          original: line
        });
        break;
      }
    }
  });
  
  return results;
};

module.exports = { 
  extractTextFromFile,
  extractStructuredData 
};