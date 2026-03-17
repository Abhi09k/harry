// Emergency keywords and patterns
const EMERGENCY_PATTERNS = [
  // Chest related
  { pattern: /chest pain|chest tightness|heart attack/i, severity: 'critical', message: 'Chest pain could indicate a heart attack. Call emergency services immediately.' },
  { pattern: /breathing difficulty|shortness of breath|cannot breathe/i, severity: 'critical', message: 'Breathing difficulty requires immediate medical attention.' },
  { pattern: /fainting|passed out|unconscious|blacked out/i, severity: 'critical', message: 'Loss of consciousness is a medical emergency.' },
  
  // Bleeding
  { pattern: /severe bleeding|uncontrolled bleeding|hemorrhage/i, severity: 'critical', message: 'Severe bleeding requires immediate medical attention.' },
  
  // Head/Stroke
  { pattern: /stroke|facial drooping|slurred speech|arm weakness/i, severity: 'critical', message: 'Stroke symptoms require immediate emergency care.' },
  { pattern: /head injury|concussion|hit head|head trauma/i, severity: 'high', message: 'Head injuries can be serious. Seek medical evaluation.' },
  
  // Allergic reactions
  { pattern: /anaphylaxis|severe allergic|swelling lips|swelling tongue|difficulty swallowing/i, severity: 'critical', message: 'Severe allergic reaction requires immediate emergency treatment.' },
  
  // Poisoning
  { pattern: /poisoning|overdose|swallowed poison|drug overdose/i, severity: 'critical', message: 'Possible poisoning/overdose - call emergency services immediately.' },
  
  // Mental health
  { pattern: /suicide|kill myself|want to die|self harm/i, severity: 'critical', message: 'Mental health crisis - please contact a crisis hotline or emergency services immediately.' },
  
  // Seizures
  { pattern: /seizure|convulsion|fitting/i, severity: 'critical', message: 'Seizure activity requires medical attention.' },
  
  // Severe pain
  { pattern: /severe pain|worst pain|unbearable pain/i, severity: 'high', message: 'Severe pain should be evaluated by a healthcare provider.' },
  
  // Pregnancy
  { pattern: /pregnancy bleeding|pregnancy severe pain|ectopic/i, severity: 'critical', message: 'Pregnancy complications require immediate medical attention.' }
];

const detectEmergency = (text) => {
  if (!text || typeof text !== 'string') return null;
  
  const lowerText = text.toLowerCase();
  
  for (const pattern of EMERGENCY_PATTERNS) {
    if (pattern.pattern.test(lowerText)) {
      return {
        detected: true,
        severity: pattern.severity,
        reason: pattern.pattern.source,
        message: pattern.message
      };
    }
  }
  
  return null;
};

const getEmergencyMessage = (severity = 'critical') => {
  const messages = {
    critical: '🚨 EMERGENCY: This may be life-threatening. Please call emergency services (911) or go to the nearest emergency room IMMEDIATELY.',
    high: '⚠️ URGENT: You should seek medical attention as soon as possible. Please visit an urgent care or emergency room.',
    moderate: '📅 ATTENTION: You should schedule an appointment with a healthcare provider soon.'
  };
  
  return messages[severity] || messages.critical;
};

module.exports = {
  detectEmergency,
  getEmergencyMessage,
  EMERGENCY_PATTERNS
};