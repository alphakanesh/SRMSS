require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@srmss.lk',
        password: 'admin123',
        role: 'admin',
        depot: 'Colombo Main Depot'
      },
      {
        name: 'Sunil Perera',
        email: 'supervisor@srmss.lk',
        password: 'super123',
        role: 'supervisor',
        depot: 'Colombo Main Depot'
      },
      {
        name: 'Kamal Silva',
        email: 'operator@srmss.lk',
        password: 'oper123',
        role: 'operator',
        depot: 'Colombo Main Depot'
      }
    ]);

    console.log('✅ Users seeded successfully!');
    console.log(`Created ${users.length} users`);

    console.log('\n📧 Login credentials:');
    console.log('Admin:');
    console.log('  Email: admin@srmss.lk');
    console.log('  Password: admin123');

    console.log('\nSupervisor:');
    console.log('  Email: supervisor@srmss.lk');
    console.log('  Password: super123');

    console.log('\nOperator:');
    console.log('  Email: operator@srmss.lk');
    console.log('  Password: oper123');

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();