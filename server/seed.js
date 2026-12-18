import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = 'admin@incidentdesk.com';

  if (await User.findOne({ email })) {
    console.log('Admin already exists');
  } else {
    await User.create({ name: 'Admin', email, password: 'Admin@123', role: 'admin' });
    console.log('Admin created -> admin@incidentdesk.com / Admin@123');
  }
  await mongoose.disconnect();
};

run();