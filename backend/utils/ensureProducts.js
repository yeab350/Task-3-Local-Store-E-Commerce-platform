const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');

module.exports = async function ensureProductsSeeded() {
  const count = await Product.countDocuments();
  if (count > 0) {
    return false;
  }

  const filePath = path.join(__dirname, '..', 'data', 'products.json');
  if (!fs.existsSync(filePath)) {
    console.warn('⚠️  Seed file products.json not found; skipping product seeding.');
    return false;
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const records = JSON.parse(raw);
  if (!Array.isArray(records) || records.length === 0) {
    console.warn('⚠️  Seed file is empty; skipping product seeding.');
    return false;
  }

  await Product.insertMany(records);
  console.log(`🌱 Seeded ${records.length} products into the database.`);
  return true;
};
