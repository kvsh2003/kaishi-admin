import mongoose, { Schema, Document } from "mongoose";

export interface IOtp extends Document {
  email: string;
  otp: string;
  purpose: string;
  dashboard: string;
  expiresAt: Date;
  createdAt: Date;
}

const OtpSchema: Schema = new Schema(
  {
    email: { type: String, required: true },
    otp: { type: String, required: true },
    purpose: { type: String, default: "LOGIN_2FA" },
    dashboard: { type: String, required: true }, // "ADMIN_PORTAL" or "EMPLOYEE_PORTAL"
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

if (process.env.NODE_ENV === "development" && mongoose.models.Otp) {
  delete mongoose.models.Otp;
}

export default mongoose.models.Otp || mongoose.model<IOtp>("Otp", OtpSchema);
