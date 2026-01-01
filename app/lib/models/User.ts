// filepath: /Users/arnavbhattacharya/Documents/CODES/claimwars-backend/app/lib/models/User.ts
import { Schema, model, models } from "mongoose";

const userSchema = new Schema(
  {
    clerkId: { type: String, required: true, unique: true }, // To link with Clerk user ID
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    timezone: { type: String, default: "UTC" },
    // Add other fields from your existing User model here
  },
  {
    timestamps: true,
  }
);

const User = models.User || model("User", userSchema);
export default User;
