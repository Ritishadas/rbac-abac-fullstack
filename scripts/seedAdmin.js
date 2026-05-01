require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../src/models/user');

const seedAdmins = async () => {
    try {
        // 2. Check if ADMINS exists
        if (!process.env.ADMINS) {
            throw new Error("ADMINS not defined in .env");
        }

        // 3. Convert string → object
        const admins = JSON.parse(process.env.ADMINS);

        // 4. Loop through each admin
        for (const username in admins) {
            const password = admins[username];

            // 5. Check if already exists
            const existingAdmin = await User.findOne({ username });

            if (existingAdmin) {
                console.log(`Admin ${username} already exists`);
                continue;
            }
            
            // 6. Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // 7. Create admin
            await User.create({
                username,
                password: hashedPassword,
                role: 'admin'
            });

            console.log(`Admin created: ${username}`);
        }

    } catch (error) {
        console.error('Seeding failed:', error.message);
    } finally {
        // 8. Disconnect DB
        await mongoose.disconnect();
        console.log('MongoDB disconnected');
    }
};

// 9. Run function
seedAdmins();