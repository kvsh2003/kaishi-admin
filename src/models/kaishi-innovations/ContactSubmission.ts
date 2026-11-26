import mongoose, { Schema, Document } from "mongoose";

export interface IContactSubmission extends Document {
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  newsletter: boolean;
  status: "New" | "Contacted" | "Resolved";
  createdAt: Date;
}

const ContactSubmissionSchema: Schema = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, default: "" },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    service: { type: String, default: "Software Development" },
    message: { type: String, required: true },
    newsletter: { type: Boolean, default: false },
    status: { type: String, enum: ["New", "Contacted", "Resolved"], default: "New" },
  },
  { timestamps: true }
);

export default mongoose.models.ContactSubmission ||
  mongoose.model<IContactSubmission>("ContactSubmission", ContactSubmissionSchema);
