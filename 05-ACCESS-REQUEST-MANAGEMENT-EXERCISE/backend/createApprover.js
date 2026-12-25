require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createApprover = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingUser = await User.findOne({
            email: 'approver@example.com'
        });

        if (existingUser) {
            console.log('Approver already exists!');
            return;
        }

        const hashedPassword = await bcrypt.hash('approver123', 10);

        await User.create({
            name: 'Admin Approver',
            email: 'approver@example.com',
            password: hashedPassword,
            role: 'APPROVER'
        });

        console.log('Approver created successfully!');

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createApprover();