/*
  Seed products into MongoDB.
  Usage:
    node scripts/seedProducts.js          # inserts without clearing
    node scripts/seedProducts.js --reset  # clears products then inserts
*/

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Product = require('../models/Product');

dotenv.config();

async function run() {
  try {
    await connectDB();
    const reset = process.argv.includes('--reset');
    const file = path.join(__dirname, '..', 'data', 'products.json');
    const raw = fs.readFileSync(file, 'utf-8');
    const products = JSON.parse(raw);

    if (reset) {
      await Product.deleteMany({});
      console.log('Cleared existing products');
    }

    // Upsert by name to avoid duplicate seeding
    for (const p of products) {
      await Product.updateOne({ name: p.name }, { $set: p }, { upsert: true });
    }

    const count = await Product.countDocuments();
    console.log(`✅ Seeding complete. Products in collection: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

run();
