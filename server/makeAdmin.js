import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";

const email = process.argv[2];

if (!email) {
  console.log("Usage: node makeAdmin.js student@example.edu");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate(
  { email: email.toLowerCase().trim() },
  { role: "admin" },
  { new: true }
);

if (!user) {
  console.log("No user found with email:", email);
} else {
  console.log(`Updated ${user.email} to role: ${user.role}`);
}

await mongoose.disconnect();
