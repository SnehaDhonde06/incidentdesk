import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const run = async () => {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@incidentdesk.com';
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password || password.length < 8) {
    console.log('Set SEED_ADMIN_PASSWORD (min 8 chars) first.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: 'incidentdesk' });

  let admin = await User.findOne({ email });
  if (admin) {
    admin.password = password; // pre-save hook hashes it again
    admin.role = 'admin';
    await admin.save();
    console.log(`Admin password updated for ${email}`);
  } else {
    await User.create({ name: 'Admin', email, password, role: 'admin' });
    console.log(`Admin created: ${email}`);
  }
  await mongoose.disconnect();
};

run();