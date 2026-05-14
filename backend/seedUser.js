import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./models/User.js";

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const userId = "admin";
    const plainPassword = "admin123";

    const existing = await User.findOne({ userId });
    if (existing) {
      console.log("User already exists:", userId);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    await User.create({
      firstName: "Project",
      lastName: "Admin",
      userId,
      password: hashedPassword
    });

    console.log("Seed user created:");
    console.log("userId:", userId);
    console.log("password:", plainPassword);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
