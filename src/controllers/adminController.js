const User = require('../models/user');
const { Category } = require('../models/category');

/*
=====================================================
1. GET ALL USERS
=====================================================
- Fetch all users from database
- Exclude password field for security
- Sort users by newest first (createdAt descending)
*/
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password') // remove password from response
            .sort({ createdAt: -1 }); // newest users first

        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch users' });
    }
};

/*
=====================================================
2. UPDATE USER ROLE (ADMIN ACTION)
=====================================================
Flow:
- Get new role from request
- Allow only specific roles (viewer, manager)
- Find user by ID
- Prevent admin role modification
- If demoting manager → ensure they are not assigned to any category
- Update role and save
*/
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        // Allowed roles for this operation
        const allowedRoles = ['viewer', 'manager'];

        // Validate role input
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: 'Role must be viewer or manager'
            });
        }

        // Find user by ID
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent changing admin role from this endpoint
        if (user.role === 'admin') {
            return res.status(400).json({
                message: 'Admin role cannot be changed here'
            });
        }

        /*
        If changing role to "viewer":
        - Check if user is currently managing any category
        - If yes → block downgrade until reassignment
        */
        if (role === 'viewer') {
            const assignedCategory = await Category.findOne({
                assignedManager: user._id
            });

            if (assignedCategory) {
                return res.status(400).json({
                    message: `Reassign ${assignedCategory.name} before demoting this manager`
                });
            }
        }

        // Update user role
        user.role = role;

        // Save updated user
        await user.save();

        // Send response (safe fields only)
        res.json({
            message: `User role changed to ${role}`,
            user: {
                id: user._id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update user role' });
    }
};

module.exports = { getAllUsers, updateUserRole };