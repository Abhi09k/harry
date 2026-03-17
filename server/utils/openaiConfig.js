const OpenAI = require('openai');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 3600 }); // Cache for 1 hour

// Check if OpenAI API key is available
const hasOpenAIKey = !!process.env.OPENAI_API_KEY;

let openai = null;
if (hasOpenAIKey) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
  console.log('✅ OpenAI API key found - using real AI responses');
} else {
  console.log('⚠️  OpenAI API key not found - using mock responses');
}

const SYSTEM_MESSAGES = {
  default: "You are a helpful AI medical assistant. Provide general health information in simple language. Always include appropriate disclaimers.",
  symptomChecker: "You are a symptom checker AI. Be thorough but cautious.",
  reportAnalysis: "You are a medical report analyst. Explain lab results in simple terms.",
  medicineInfo: "You are a medicine information specialist. Provide accurate information about medications."
};

// Mock responses for when OpenAI is not available
const MOCK_RESPONSES = {
  chat: (message) => {
    const responses = [
      "I understand you're asking about health concerns. Based on general medical knowledge, here's some information that might help. However, please remember this is for educational purposes only and you should consult a healthcare professional for proper medical advice.",
      
      "Thank you for your question. While I can provide general health information, it's important to note that every person's situation is unique. A healthcare provider can give you personalized advice based on your specific circumstances.",
      
      "That's an important health question. Here's some general information that might be helpful. Remember that this is not medical advice, and you should always consult with a qualified healthcare provider for proper diagnosis and treatment."
    ];
    
    // Simple keyword-based responses
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('headache')) {
      return "Headaches can have many causes including tension, dehydration, eye strain, or migraines. Common remedies include rest, hydration, and over-the-counter pain relievers. If headaches are severe or persistent, please consult a doctor.";
    } else if (lowerMsg.includes('fever')) {
      return "Fever is usually a sign that your body is fighting an infection. Rest, stay hydrated, and monitor your temperature. If fever is very high (over 103°F/39.4°C) or persists for more than 3 days, seek medical attention.";
    } else if (lowerMsg.includes('cold') || lowerMsg.includes('flu')) {
      return "Common cold and flu symptoms include runny nose, sore throat, cough, and fatigue. Rest, fluids, and over-the-counter medications can help. Seek medical help if symptoms are severe or you have difficulty breathing.";
    } else if (lowerMsg.includes('symptom')) {
      return "Symptoms are your body's way of signaling that something might be wrong. It's important to track your symptoms and consult a healthcare provider for proper evaluation.";
    }
    
    return responses[Math.floor(Math.random() * responses.length)];
  },
  
  symptomChecker: (symptoms) => {
    const lowerSym = symptoms.toLowerCase();
    
    let conditions = [];
    if (lowerSym.includes('headache')) {
      conditions = ['Tension headache', 'Migraine', 'Sinusitis'];
    } else if (lowerSym.includes('fever')) {
      conditions = ['Common cold', 'Flu (Influenza)', 'Viral infection'];
    } else if (lowerSym.includes('cough')) {
      conditions = ['Common cold', 'Bronchitis', 'Allergies'];
    } else if (lowerSym.includes('stomach')) {
      conditions = ['Indigestion', 'Gastritis', 'Food poisoning'];
    } else {
      conditions = ['Common cold', 'Viral infection', 'Allergic reaction'];
    }
    
    return `Based on the symptoms you described, here's a general analysis:

🔍 POSSIBLE CONDITIONS:
1. ${conditions[0]} - Common可能性
2. ${conditions[1]} - Less common可能性
3. ${conditions[2]} - Possible but less likely

📋 FOLLOW-UP QUESTIONS:
1. How long have you had these symptoms?
2. On a scale of 1-10, how severe is your discomfort?
3. Have you tried any medications or remedies?

⚠️ SEVERITY: Mild to Moderate

💡 RECOMMENDATIONS:
- Rest and stay hydrated
- Monitor your symptoms
- Consult a healthcare provider if symptoms persist or worsen

Remember: This is not a medical diagnosis. Please consult a healthcare professional for proper evaluation.`;
  },
  
  medicineInfo: (medicine) => {
    const commonMeds = {
      'paracetamol': {
        uses: 'Pain relief, fever reduction',
        dosage: '500-1000mg every 4-6 hours, max 4000mg per day',
        sideEffects: 'Usually well-tolerated. Rare side effects include rash, liver problems with overdose',
        warnings: 'Avoid alcohol, do not exceed recommended dose',
        interactions: 'May interact with blood thinners'
      },
      'ibuprofen': {
        uses: 'Pain relief, inflammation, fever',
        dosage: '200-400mg every 4-6 hours with food',
        sideEffects: 'Stomach upset, heartburn, nausea',
        warnings: 'Avoid if you have stomach ulcers, kidney problems',
        interactions: 'May interact with blood pressure medications'
      },
      'amoxicillin': {
        uses: 'Bacterial infections',
        dosage: '250-500mg every 8 hours',
        sideEffects: 'Diarrhea, nausea, rash',
        warnings: 'Complete the full course, allergic reactions possible',
        interactions: 'May reduce birth control effectiveness'
      }
    };
    
    const med = medicine.toLowerCase();
    const info = commonMeds[med] || commonMeds['paracetamol'];
    
    return `💊 **${medicine.toUpperCase()} Information**

**USES:**
${info.uses}

**DOSAGE:**
${info.dosage}
*Always follow your doctor's prescription*

**SIDE EFFECTS:**
${info.sideEffects}

**WARNINGS:**
${info.warnings}

**DRUG INTERACTIONS:**
${info.interactions}

⚠️ This information is for reference only. Always consult your healthcare provider before taking any medication.`;
  },
  
  reportAnalysis: () => {
    return `📊 **Medical Report Analysis**

Based on the report you uploaded, here's a general interpretation:

**SUMMARY:**
The report shows typical values that are mostly within normal ranges. Some values may be slightly elevated or decreased, which could be due to various factors including diet, time of day, or temporary conditions.

**ABNORMAL VALUES:**
- No critical abnormalities detected in this preliminary analysis

**EXPLANATION:**
Medical reports contain many different measurements that together give a picture of your health. Each value has a normal reference range, but being slightly outside this range doesn't always indicate a problem.

**RECOMMENDATIONS:**
1. Share this report with your healthcare provider for proper interpretation
2. They can explain what each value means in the context of your overall health
3. Follow up on any values marked as abnormal by the laboratory

⚠️ This is an automated analysis. Always consult with a qualified healthcare professional for proper medical advice.`;
  },
  
  imageAnalysis: () => {
    return `🖼️ **Image Analysis Results**

Based on the image you provided:

**OBSERVATIONS:**
- The image shows typical skin texture
- No obvious signs of severe abnormalities detected
- Visual characteristics appear within normal range

**POSSIBLE EXPLANATIONS:**
1. Normal variation in skin appearance
2. Minor skin irritation (if symptoms present)
3. Could be related to environmental factors

**SEVERITY ASSESSMENT:**
Mild - No immediate concern based on visual analysis alone

**RECOMMENDATIONS:**
1. Monitor the area for any changes
2. Keep the area clean and moisturized
3. Consult a dermatologist if you notice:
   - Changes in size, shape, or color
   - Bleeding or itching
   - Pain or discomfort

⚠️ **IMPORTANT DISCLAIMER:** 
This is a basic image analysis and should not be considered a medical diagnosis. Many skin conditions look similar and require professional evaluation. Always consult a healthcare provider for proper diagnosis.`;
  }
};

const getAIResponse = async (prompt, type = 'default', maxTokens = 500) => {
  try {
    // Check cache first
    const cacheKey = `${type}:${prompt.substring(0, 100)}`;
    const cachedResponse = cache.get(cacheKey);
    if (cachedResponse) {
      console.log('📦 Returning cached response');
      return cachedResponse;
    }

    // If no OpenAI key, return mock response
    if (!hasOpenAIKey) {
      console.log('🤖 Using mock response for:', type);
      
      let mockResponse;
      if (type === 'symptomChecker') {
        mockResponse = MOCK_RESPONSES.symptomChecker(prompt);
      } else if (type === 'medicineInfo') {
        // Extract medicine name from prompt
        const match = prompt.match(/medicine "([^"]+)"/i) || prompt.match(/"([^"]+)"/);
        const medicine = match ? match[1] : 'paracetamol';
        mockResponse = MOCK_RESPONSES.medicineInfo(medicine);
      } else if (type === 'reportAnalysis') {
        mockResponse = MOCK_RESPONSES.reportAnalysis();
      } else {
        mockResponse = MOCK_RESPONSES.chat(prompt);
      }
      
      // Cache the mock response
      cache.set(cacheKey, mockResponse);
      return mockResponse;
    }

    // Use real OpenAI if key is available
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: SYSTEM_MESSAGES[type] || SYSTEM_MESSAGES.default },
        { role: "user", content: prompt }
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    });

    const response = completion.choices[0].message.content;
    
    // Cache the response
    cache.set(cacheKey, response);
    
    return response;
  } catch (error) {
    console.error('AI response error:', error);
    
    // Fallback to mock response on error
    console.log('⚠️  Falling back to mock response due to error');
    return MOCK_RESPONSES.chat(prompt);
  }
};

const getStructuredAIResponse = async (prompt, type, parseJSON = false) => {
  try {
    const response = await getAIResponse(prompt, type, 800);
    
    // Try to parse JSON if requested
    if (parseJSON) {
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
      }
    }
    
    return response;
  } catch (error) {
    throw error;
  }
};

module.exports = { 
  getAIResponse, 
  getStructuredAIResponse,
  SYSTEM_MESSAGES,
  hasOpenAIKey
};