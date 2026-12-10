import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const DEMO_STUDENT = {
  name: 'Aarav Sharma (Demo Student)',
  email: 'student@eklavya.test',
  studentPassword: 'Student@123',
  parentPassword: 'Parent@123',
};

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB.');

  const passwordHash = await bcrypt.hash(DEMO_STUDENT.studentPassword, 10);
  const parentPasswordHash = await bcrypt.hash(DEMO_STUDENT.parentPassword, 10);

  let user = await User.findOne({ email: DEMO_STUDENT.email });
  if (!user) {
    user = await User.create({
      name: DEMO_STUDENT.name,
      email: DEMO_STUDENT.email,
      passwordHash,
      role: 'student',
      parentPasswordHash,
      parentMustChangePassword: false,
      onboardingCompleted: true,
      onboardingCompletedAt: new Date(),
      profile: {
        age: 15,
        studyMedium: 'CBSE',
        fatherName: 'Rajesh Sharma',
        schoolName: 'Kendriya Vidyalaya Demo',
        schoolCity: 'Delhi',
      },
    });
    console.log('Created demo student + linked parent user:', user.email);
  } else {
    user.passwordHash = passwordHash;
    user.parentPasswordHash = parentPasswordHash;
    user.parentMustChangePassword = false;
    await user.save();
    console.log('Updated existing demo student + linked parent user:', user.email);
  }

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});

