const mongoose = require('mongoose');
const { Category, predefinedCategoryNames } = require('../models/category');

const seedCategories = async () => {
  const operations = predefinedCategoryNames.map((name) => ({
    updateOne: {
      filter: { name },
      update: { $setOnInsert: { name } },
      upsert: true
    }
  }));

  await Category.bulkWrite(operations);
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/RBAC');
    await seedCategories();
    console.log('Database connected');
  } catch (err) {
    console.error('Error connecting database:', err.message);
    process.exit(1);
  } 
};

module.exports = connectDB;
