const Item = require('../models/item');
const { Category } = require('../models/category');

/*
=====================================================
UTILITY: Normalize item name
=====================================================
- Trim spaces
- Convert to lowercase
- Ensures "Rose", "rose", " ROSE " → same value
*/
const normalizeName = (name) => name.trim().toLowerCase();

/*
=====================================================
1. GROUP ITEMS BY CATEGORY (FOR VIEW PAGE)
=====================================================
*/
const buildGroupedItems = async () => {
  const categories = await Category.find()
    .populate('assignedManager', 'username role')
    .sort({ name: 1 })
    .lean();

  const items = await Item.find().sort({ name: 1 }).lean();

  const itemsByCategoryId = items.reduce((acc, item) => {
    const key = item.categoryId.toString();

    if (!acc[key]) acc[key] = [];

    acc[key].push(item);
    return acc;
  }, {});

  return categories.map((category) => ({
    ...category,
    items: itemsByCategoryId[category._id.toString()] || []
  }));
};

/*
=====================================================
2. ABAC CHECK (CATEGORY OWNERSHIP)
=====================================================
- Manager → only their category
- Admin → full access
*/
const loadCategoryForManagerAction = async (user, categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    return { status: 404, body: { message: 'Category not found' } };
  }

  if (
    user.role === 'manager' &&
    (!category.assignedManager ||
      category.assignedManager.toString() !== user.id)
  ) {
    return {
      status: 403,
      body: { message: 'Forbidden: not your assigned category' }
    };
  }

  return { category };
};

/*
=====================================================
3. GET ITEMS (ALL ROLES)
=====================================================
*/
const getItems = async (req, res) => {
  try {
    const categories = await buildGroupedItems();
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch items' });
  }
};

/*
=====================================================
4. CREATE ITEM
=====================================================
- Normalize name (case-insensitive)
- Check duplicate in same category
- ABAC check
*/
const createItem = async (req, res) => {
  try {
    const { name, categoryId } = req.body;

    if (!name || !categoryId) {
      return res
        .status(400)
        .json({ message: 'name and categoryId are required' });
    }

    const normalizedName = normalizeName(name);

    // ABAC check
    const categoryResult = await loadCategoryForManagerAction(
      req.user,
      categoryId
    );
    if (!categoryResult.category) {
      return res
        .status(categoryResult.status)
        .json(categoryResult.body);
    }

    // 🔴 Duplicate check (case-insensitive)
    const existingItem = await Item.findOne({
      name: normalizedName,
      categoryId
    });

    if (existingItem) {
      return res.status(400).json({
        message:
          'Item with this name already exists in this category'
      });
    }

    const item = await Item.create({
      name: normalizedName,
      categoryId
    });

    res.status(201).json({ message: 'Item created', item });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create item' });
  }
};

/*
=====================================================
5. UPDATE ITEM
=====================================================
- Manager → only their category
- Cannot move category
- Case-insensitive duplicate check
*/
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const nextCategoryId =
      req.body.categoryId || item.categoryId.toString();

    // ABAC check
    const categoryResult = await loadCategoryForManagerAction(
      req.user,
      nextCategoryId
    );

    if (!categoryResult.category) {
      return res
        .status(categoryResult.status)
        .json(categoryResult.body);
    }

    // Manager cannot change category
    if (
      req.user.role === 'manager' &&
      nextCategoryId !== item.categoryId.toString()
    ) {
      return res.status(403).json({
        message:
          'Managers cannot move items to another category'
      });
    }

    // 🔴 Update name with normalization + duplicate check
    if (req.body.name) {
      const normalizedName = normalizeName(req.body.name);

      const existingItem = await Item.findOne({
        name: normalizedName,
        categoryId: item.categoryId,
        _id: { $ne: item._id }
      });

      if (existingItem) {
        return res.status(400).json({
          message:
            'Item with this name already exists in this category'
        });
      }

      item.name = normalizedName;
    }

    // Only admin can change category
    if (req.user.role === 'admin' && req.body.categoryId) {
      item.categoryId = req.body.categoryId;
    }

    await item.save();

    res.json({ message: 'Item updated', item });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update item' });
  }
};

/*
=====================================================
6. DELETE ITEM
=====================================================
- Manager → only their category
- Admin → full access
*/
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // ABAC check
    const categoryResult = await loadCategoryForManagerAction(
      req.user,
      item.categoryId
    );

    if (!categoryResult.category) {
      return res
        .status(categoryResult.status)
        .json(categoryResult.body);
    }

    await item.deleteOne();

    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete item' });
  }
};

module.exports = {
  getItems,
  createItem,
  updateItem,
  deleteItem
};