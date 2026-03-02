const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
const Event = require("./models/Event");

const MONGO_URI = process.env.MONGO_URI;

const seedData = async () => {
    await mongoose.connect(MONGO_URI, { dbName: "myapp" });
    console.log("Connected to MongoDB for seeding...");

    // --- Seed Admin ---
    let admin = await User.findOne({ email: "admin@campuslive.com" });
    if (!admin) {
        const hashedPassword = await bcrypt.hash("Admin@123", 10);
        admin = await User.create({
            firstName: "Admin",
            lastName: "CampusLive",
            email: "admin@campuslive.com",
            password: hashedPassword,
            role: "admin",
        });
        console.log("✅ Admin created:", admin.email);
    } else {
        console.log("ℹ️  Admin already exists:", admin.email);
    }

    // --- Seed Users ---
    const usersData = [
        { firstName: "Rahul", lastName: "Sharma", email: "rahul@gmail.com" },
        { firstName: "Priya", lastName: "Patel", email: "priya@gmail.com" },
        { firstName: "Amit", lastName: "Kumar", email: "amit@gmail.com" },
        { firstName: "Sneha", lastName: "Singh", email: "sneha@gmail.com" },
    ];

    const createdUsers = [];
    for (const u of usersData) {
        let user = await User.findOne({ email: u.email });
        if (!user) {
            const hashedPassword = await bcrypt.hash("User@123", 10);
            user = await User.create({ ...u, password: hashedPassword, role: "user" });
            console.log("✅ User created:", user.email);
        } else {
            console.log("ℹ️  User already exists:", user.email);
        }
        createdUsers.push(user);
    }

    // --- Seed Events ---
    const eventsData = [
        {
            title: "Tech Fest 2025 — Hackathon",
            description:
                "A 24-hour hackathon where teams compete to build innovative solutions for real-world problems. Open to all students. Prizes worth ₹50,000!",
            date: "15/03/2025",
            time: "10:00 AM",
            venue: "Main Auditorium, Block A",
            maxParticipants: 200,
            status: "upcoming",
        },
        {
            title: "Cultural Night — Rhythm & Soul",
            description:
                "An evening of music, dance, and drama performances by talented students from across all departments. The stage is yours!",
            date: "20/03/2025",
            time: "6:00 PM",
            venue: "Open Air Theatre",
            maxParticipants: 500,
            status: "upcoming",
        },
        {
            title: "Sports Day — Annual Athletics",
            description:
                "Annual inter-department sports competition including track & field, basketball, football, and cricket. May the best team win!",
            date: "25/03/2025",
            time: "8:00 AM",
            venue: "Sports Ground",
            maxParticipants: 300,
            status: "upcoming",
        },
        {
            title: "Workshop — AI & Machine Learning",
            description:
                "A hands-on workshop on Artificial Intelligence and Machine Learning fundamentals. Industry experts guide you through real projects.",
            date: "10/02/2025",
            time: "9:00 AM",
            venue: "Computer Lab, Block C",
            maxParticipants: 60,
            status: "completed",
        },
        {
            title: "Entrepreneurship Summit 2025",
            description:
                "Panel discussions with startup founders, pitch competitions, and networking sessions with Angel investors and VCs.",
            date: "14/02/2025",
            time: "11:00 AM",
            venue: "Conference Hall, Block B",
            maxParticipants: 150,
            status: "completed",
        },
    ];

    for (const eventData of eventsData) {
        const existing = await Event.findOne({ title: eventData.title });
        if (!existing) {
            const event = await Event.create({ ...eventData, creator: admin._id });
            // Register some users in upcoming events
            if (event.status === "upcoming" && createdUsers.length > 0) {
                const usersToRegister = createdUsers.slice(0, 2);
                event.registeredUsers = usersToRegister.map((u) => u._id);
                await event.save();
                for (const u of usersToRegister) {
                    await User.findByIdAndUpdate(u._id, {
                        $addToSet: { registeredEvents: event._id },
                    });
                }
            }
            console.log("✅ Event created:", event.title);
        } else {
            console.log("ℹ️  Event already exists:", existing.title);
        }
    }

    console.log("\n🎉 Seeding complete!");
    console.log("\n📋 Login Credentials:");
    console.log("   Admin  → admin@campuslive.com / Admin@123");
    console.log("   User 1 → rahul@gmail.com / User@123");
    console.log("   User 2 → priya@gmail.com / User@123");
    console.log("   User 3 → amit@gmail.com / User@123");
    console.log("   User 4 → sneha@gmail.com / User@123");

    await mongoose.disconnect();
    process.exit(0);
};

seedData().catch((err) => {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
});
