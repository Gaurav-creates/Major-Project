const mongoose = require('mongoose');
const Notification = require('./modal/Notification');
const Patient = require('./modal/Patient');
require('dotenv').config();

async function test() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const patient = await Patient.findOne({ email: 'patient1@example.com' });
        if (!patient) {
            console.log('Patient not found');
            process.exit(1);
        }

        const countBefore = await Notification.countDocuments({ recipient: patient._id, isRead: false });
        console.log('Unread count before:', countBefore);

        const notif = await Notification.create({
            recipient: patient._id,
            recipientModel: 'Patient',
            title: 'Test Notification',
            message: 'This is a test notification',
            isRead: false
        });
        console.log('Created notification:', notif._id);

        const countAfter = await Notification.countDocuments({ recipient: patient._id, isRead: false });
        console.log('Unread count after:', countAfter);

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

test();
