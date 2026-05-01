const User = require('../models/user');
const { Category } = require('../models/category');

/*
=====================================================
1. GET ALL CATEGORIES
=====================================================
- Fetch all categories from DB
- Populate assignedManager field (show username + role)
- Sort categories alphabetically
*/
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate('assignedManager', 'username role') // replace managerId with actual user info
      .sort({ name: 1 }); // sort by category name (ascending)

    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
};

/*
=====================================================
2. ASSIGN MANAGER TO CATEGORY (ADMIN ACTION)
=====================================================
Flow:
- Get managerId from request body
- Find category + manager
- Ensure both exist
- Ensure selected user is actually a manager
- Ensure manager is not already assigned to another category
- Assign manager to category
*/
const assignManager = async (req, res) => {
  try {
    const { managerId } = req.body;

    // Check if managerId is provided
    if (!managerId) {
      return res.status(400).json({ message: 'managerId is required' });
    }

    /*
    Fetch category and manager in parallel
    - Improves performance (faster than sequential queries)
    */
    const [category, manager] = await Promise.all([
      Category.findById(req.params.id),
      User.findById(managerId)
    ]);

    // Check if category exists
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if manager user exists
    if (!manager) {
      return res.status(404).json({ message: 'Manager user not found' });
    }

    // Ensure selected user actually has "manager" role
    if (manager.role !== 'manager') {
      return res.status(400).json({
        message: 'Selected user must have manager role'
      });
    }

    /*
    Ensure one manager is assigned to ONLY one category
    - Prevents same manager managing multiple categories
    */
    const existingCategoryForManager = await Category.findOne({
      assignedManager: manager._id,
      _id: { $ne: category._id } // exclude current category
    });

    if (existingCategoryForManager) {
      return res.status(400).json({
        message: `${manager.username} is already assigned to ${existingCategoryForManager.name}`
      });
    }

    // Assign manager to category
    category.assignedManager = manager._id;

    // Save changes
    await category.save();

    // Populate manager details before sending response
    await category.populate('assignedManager', 'username role');

    // Send success response
    res.json({
      message: `Manager assigned to ${category.name}`,
      category
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to assign manager' });
  }
};

module.exports = { getCategories, assignManager };