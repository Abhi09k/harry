const validator = require('validator');

const validateEmail = (email) => {
  return validator.isEmail(email);
};

const validatePassword = (password) => {
  return {
    isValid: password.length >= 8 && 
             /[A-Z]/.test(password) && 
             /[a-z]/.test(password) && 
             /[0-9]/.test(password) &&
             /[!@#$%^&*]/.test(password),
    requirements: {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*]/.test(password)
    }
  };
};

const validatePhone = (phone) => {
  return validator.isMobilePhone(phone, 'any');
};

const validateURL = (url) => {
  return validator.isURL(url);
};

const sanitizeInput = (input) => {
  return validator.escape(input.trim());
};

const validateBloodGroup = (bloodGroup) => {
  const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  return validGroups.includes(bloodGroup);
};

const validateAge = (age) => {
  return age >= 0 && age <= 150;
};

const validateHeight = (height) => {
  return height >= 50 && height <= 250; // cm
};

const validateWeight = (weight) => {
  return weight >= 2 && weight <= 300; // kg
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  validateURL,
  sanitizeInput,
  validateBloodGroup,
  validateAge,
  validateHeight,
  validateWeight
};