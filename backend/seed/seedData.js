import fs from "fs";
import path from "path";
import csv from "csv-parser";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

import Patient from "../models/Patient.js";
import VitalMeasurement from "../models/VitalMeasurement.js";
import User from "../models/User.js";

dotenv.config();

// Path to CSV data file
const csvFilePath = path.join(process.cwd(), "seed", "human_vital_signs.csv");

// Limits to control amount of seeded data
const MAX_PATIENTS = 200;
const BATCH_SIZE = 200;

// Safe conversion to number
function toNumber(value) {
  const n = Number(String(value ?? "").trim());
  return Number.isNaN(n) ? undefined : n;
}

async function seed() {
  // Connect to MongoDB
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected for seeding");

  // Clear existing data
  await VitalMeasurement.deleteMany({});
  await Patient.deleteMany({});
  await User.deleteMany({});
  console.log("Existing users, patients and vitals removed");

  // Create admin user with hashed password
  const adminPasswordPlain = process.env.ADMIN_PASSWORD || "admin123";
  const adminPasswordHash = await bcrypt.hash(adminPasswordPlain, 10);

  await User.create({
    firstName: "Admin",
    lastName: "User",
    userId: "admin",
    password: adminPasswordHash
  });

  console.log("Admin user created (userId: admin)");

  // Map external patient ID to MongoDB _id
  const patientMap = new Map();
  const vitalsBuffer = [];

  let insertedPatients = 0;
  let insertedVitals = 0;

  // Stream CSV file
  const stream = fs.createReadStream(csvFilePath).pipe(csv());

  for await (const row of stream) {
    const externalPatientId = toNumber(row["Patient ID"]);
    if (!externalPatientId) continue;

    // Create patient only once per external ID
    if (!patientMap.has(externalPatientId)) {
      if (insertedPatients >= MAX_PATIENTS) continue;

      const genderRaw = String(row["Gender"] || "").trim().toLowerCase();
      const gender =
        genderRaw === "male" || genderRaw === "female" ? genderRaw : undefined;

      const patient = await Patient.create({
        externalPatientId,
        age: toNumber(row["Age"]),
        gender,
        weightKg: toNumber(row["Weight (kg)"]),
        heightM: toNumber(row["Height (m)"])
      });

      patientMap.set(externalPatientId, patient._id);
      insertedPatients++;
    }

    const patientMongoId = patientMap.get(externalPatientId);
    if (!patientMongoId) continue;

    // Prepare vital measurement
    vitalsBuffer.push({
      patient: patientMongoId,
      measuredAt: row["Timestamp"] ? new Date(row["Timestamp"]) : undefined,

      heartRate: toNumber(row["Heart Rate"]),
      respiratoryRate: toNumber(row["Respiratory Rate"]),
      temperatureC: toNumber(row["Body Temperature"]),
      oxygenSaturation: toNumber(row["Oxygen Saturation"]),
      systolicBP: toNumber(row["Systolic Blood Pressure"]),
      diastolicBP: toNumber(row["Diastolic Blood Pressure"]),

      riskCategory: String(row["Risk Category"] || "").trim() || "Low Risk"
    });

    // Insert vitals in batches
    if (vitalsBuffer.length >= BATCH_SIZE) {
      await VitalMeasurement.insertMany(vitalsBuffer);
      insertedVitals += vitalsBuffer.length;
      vitalsBuffer.length = 0;
    }
  }

  // Insert remaining vitals
  if (vitalsBuffer.length > 0) {
    await VitalMeasurement.insertMany(vitalsBuffer);
    insertedVitals += vitalsBuffer.length;
  }

  console.log(
    `Seeding completed → Users: 1, Patients: ${insertedPatients}, Vitals: ${insertedVitals}`
  );

  // Close database connection
  await mongoose.disconnect();
  process.exit(0);
}

// Handle errors during seeding
seed().catch(async (err) => {
  console.error("Seeding failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});