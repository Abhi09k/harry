const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');

const createTestUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const testUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'Test@123',
      isEmailVerified: true,
      profile: {
        age: 30,
        gender: 'male',
        bloodGroup: 'O+',
        height: 175,
        weight: 70,
        allergies: ['Pollen', 'Dust'],
        medications: ['Vitamin D'],
        medicalConditions: ['None'],
        emergencyContact: {
          name: 'Emergency Contact',
          relationship: 'Spouse',
          phone: '+1234567890'
        }
      }
    };

    // Check if user already exists
    const existingUser = await User.findOne({ email: testUser.email });
    if (existingUser) {
      console.log('❌ Test user already exists');
      process.exit(0);
    }

    // Create user
    const user = await User.create(testUser);
    console.log('✅ Test user created successfully');
    console.log('📧 Email:', testUser.email);
    console.log('🔑 Password:', testUser.password);
    console.log('⚠️  Email is pre-verified for testing');

  } catch (error) {
    console.error('❌ Error creating test user:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createTestUser();