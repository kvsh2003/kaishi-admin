import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "Super Admin" | "Admin" | "HR Manager";
  theme: "light" | "dark" | "system";
  allowedDashboards: string[];
  allowedFeatures: string[];
  createdAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["Super Admin", "Admin", "HR Manager"],
      default: "Admin",
    },
    theme: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "light",
    },
    allowedDashboards: {
      type: [String],
      default: [],
    },
    allowedFeatures: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

// Ensure schema updates (allowedDashboards, allowedFeatures, theme) are picked up during Next.js HMR
const existingModel = mongoose.models.User;
if (
  existingModel &&
  (!existingModel.schema.path("allowedFeatures") ||
    !existingModel.schema.path("allowedDashboards") ||
    !existingModel.schema.path("theme"))
) {
  delete mongoose.models.User;
}

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
