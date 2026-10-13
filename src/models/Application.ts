import mongoose, { Schema, Document } from "mongoose";

export interface IApplication extends Document {
  jobId: mongoose.Types.ObjectId | string;
  jobTitle: string;
  department: string;
  fullName: string;
  email: string;
  phone?: string;
  experience: string;
  otherExperience?: string;
  coverMessage?: string;
  cvDriveLink: string;
  cvDriveFileId: string;
  status: "Pending" | "Reviewed" | "Shortlisted" | "Rejected";
  createdAt: Date;
}

const ApplicationSchema: Schema = new Schema(
  {
    jobId: { type: Schema.Types.Mixed, required: true },
    jobTitle: { type: String, required: true },
    department: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String },
    experience: { type: String, required: true },
    otherExperience: { type: String },
    coverMessage: { type: String },
    cvDriveLink: { type: String, required: true },
    cvDriveFileId: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Reviewed", "Shortlisted", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

ApplicationSchema.index({ email: 1 });

export default mongoose.models.Application ||
  mongoose.model<IApplication>("Application", ApplicationSchema);
