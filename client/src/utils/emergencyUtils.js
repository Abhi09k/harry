// Emergency keywords that trigger alerts
export const emergencyKeywords = [
  'chest pain',
  'breathing difficulty',
  'shortness of breath',
  'fainting',
  'unconscious',
  'severe bleeding',
  'head injury',
  'stroke',
  'heart attack',
  'seizure',
  'suicide',
  'overdose',
  'poisoning',
  'severe burn',
  'broken bone protruding'
];

export const checkEmergencySymptoms = (text) => {
  const lowerText = text.toLowerCase();
  return emergencyKeywords.some(keyword => lowerText.includes(keyword));
};

export const getEmergencyMessage = () => {
  return "⚠️ EMERGENCY: This may require immediate medical attention. Please stop using this app and call emergency services (911) or visit the nearest hospital immediately.";
};