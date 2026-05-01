const mongoose = require('mongoose');

const predefinedCategoryNames = ['Fruits', 'Flowers', 'Vegetables'];

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: predefinedCategoryNames,
      trim: true
    },
    assignedManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

const Category = mongoose.model('Category', categorySchema);

module.exports = { Category, predefinedCategoryNames };
