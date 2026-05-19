const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Doctor = require('./modal/Doctor');
const Patient = require('./modal/Patient');
const Appointment = require('./modal/Appointment');
const Notification = require('./modal/Notification');

const MONGO_URI = process.env.MONGO_URI;

const healthcareCategoriesList = [
    "Primary Care",
    "Manage Your Condition",
    "Mental & Behavioral Health",
    "Sexual Health",
    "Children's Health",
    "Senior Health",
    "Women's Health",
    "Men's Health",
    "Wellness",
];

const specializations = [
    'Cardiologist', 'Dermatologist', 'Orthopedic', 'Pediatrician',
    'Neurologist', 'Gynecologist', 'General Physician', 'ENT Specialist',
    'Psychiatrist', 'Ophthalmologist'
];

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await Doctor.deleteMany({});
        await Patient.deleteMany({});
        await Appointment.deleteMany({});
        await Notification.deleteMany({});
        console.log('Cleared existing data');

        const hashedPassword = await bcrypt.hash('password123', 12);

        // Create Patients
        const patients = [];
        for (let i = 1; i <= 10; i++) {
            patients.push({
                name: `Patient ${i}`,
                email: `patient${i}@example.com`,
                password: hashedPassword,
                phone: `123456789${i}`,
                dob: new Date(1990, 0, i),
                gender: i % 2 === 0 ? 'male' : 'female',
                bloodGroup: 'O+',
                isVerified: true
            });
        }
        const createdPatients = await Patient.insertMany(patients);
        console.log('Created 10 patients');

        // Create Doctors
        const doctors = [];
        for (let i = 1; i <= 10; i++) {
            doctors.push({
                name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'][i-1]}`,
                email: `doctor${i}@example.com`,
                password: hashedPassword,
                specialization: specializations[i % specializations.length],
                category: [healthcareCategoriesList[i % healthcareCategoriesList.length]],
                qualification: 'MD, MBBS',
                experience: 5 + i,
                about: `Experienced specialist in ${specializations[i % specializations.length]} with over ${5 + i} years of practice.`,
                fees: 500 + (i * 100),
                hospitalInfo: {
                    name: `City Health Hospital ${i}`,
                    address: `${100 + i} Medical Lane`,
                    city: 'New York'
                },
                availabilityRange: {
                    startDate: new Date().toISOString().split('T')[0],
                    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    excludedWeekdays: [0, 6] // Sun, Sat
                },
                dailyTimeRanges: [
                    { start: '09:00', end: '12:00' },
                    { start: '14:00', end: '17:00' }
                ],
                slotDurationMinutes: 30,
                isVerified: true
            });
        }
        const createdDoctors = await Doctor.insertMany(doctors);
        console.log('Created 10 doctors');

        // Create some sample appointments
        const appointments = [];
        const today = new Date();
        today.setHours(0,0,0,0);

        for (let i = 0; i < 5; i++) {
            const doctor = createdDoctors[i];
            const patient = createdPatients[i];
            const slotStart = new Date(today);
            slotStart.setDate(today.getDate() + 1); // Tomorrow
            slotStart.setHours(9, 0, 0, 0);
            
            const slotEnd = new Date(slotStart);
            slotEnd.setMinutes(slotEnd.getMinutes() + 30);

            appointments.push({
                doctorId: doctor._id,
                patientId: patient._id,
                date: slotStart,
                slotStartIso: slotStart,
                slotEndIso: slotEnd,
                status: 'Scheduled',
                consultationType: 'Video Consultation',
                symptoms: 'Mild fever and headache',
                totalAmount: doctor.fees + 50,
                consultationFees: doctor.fees,
                platformFees: 50,
                paymentStatus: 'Paid',
                zegoRoomId: `room_${Date.now()}_${i}`
            });
        }
        await Appointment.insertMany(appointments);
        console.log('Created 5 sample appointments');

        // Create some notifications
        const notifications = [];
        for (let i = 0; i < 3; i++) {
            notifications.push({
                recipient: createdPatients[0]._id,
                recipientModel: 'Patient',
                title: 'Welcome to SmartCare',
                message: 'Thank you for joining SmartCare. Your profile is ready.',
                type: 'System',
                isRead: false
            });
        }
        await Notification.insertMany(notifications);
        console.log('Created 3 sample notifications');

        console.log('Seeding completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seed();
