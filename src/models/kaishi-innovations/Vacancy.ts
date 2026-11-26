import mongoose, { Schema, Document } from "mongoose";

export interface IVacancy extends Document {
  title: string;
  department: string;
  description: string;
  detailedDescription: string;
  createdDate: string;
  endDate: string;
  requirements: string[];
  location: string;
  type: string;
  tags?: string[];
  status: "Active" | "Closed";
  createdAt: Date;
}

const VacancySchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    department: { type: String, required: true },
    description: { type: String, required: true },
    detailedDescription: { type: String, required: true },
    createdDate: { type: String, required: true },
    endDate: { type: String, required: true },
    requirements: { type: [String], default: [] },
    location: { type: String, default: "100% remote" },
    type: { type: String, default: "Full-time" },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["Active", "Closed"], default: "Active" },
  },
  { timestamps: true }
);

export default mongoose.models.Vacancy || mongoose.model<IVacancy>("Vacancy", VacancySchema);
