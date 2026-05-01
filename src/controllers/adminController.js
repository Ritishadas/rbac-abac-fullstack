const User = require('../models/user');

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch users' });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const allowedRoles = ['viewer', 'manager'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ message: 'Role must be viewer or manager' });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Admin role cannot be changed here' });
        }

        user.role = role;
        await user.save();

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
