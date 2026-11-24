import mongoose, { Schema, Document } from "mongoose";

export interface IEmployee extends Document {
  name: string;
  email: string;
  password?: string;
  age: number;
  birthday?: string;
  nicNumber?: string;
  mobileNumber?: string;
  institute?: string;
  instituteEmail?: string;
  role: string;
  category?: "DEVELOPMENT" | "NON_DEVELOPMENT";
  position: string;
  address: string;
  githubUsername?: string;
  employmentType?: "PERMANENT" | "INTERN";
  internDuration?: "6_MONTHS" | "12_MONTHS" | "";
  internStartDate?: string;
  internEndDate?: string;
  resetCode?: string;
  resetCodeExpires?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const EmployeeSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false, default: "" },
    age: { type: Number, required: true },
    birthday: { type: String, default: "" },
    nicNumber: { type: String, default: "" },
    mobileNumber: { type: String, default: "" },
    institute: { type: String, default: "" },
    instituteEmail: { type: String, default: "" },
    role: { type: String, required: true },
    category: { type: String, enum: ["DEVELOPMENT", "NON_DEVELOPMENT"], default: "DEVELOPMENT" },
    position: { type: String, required: true },
    address: { type: String, required: true },
    githubUsername: { type: String, default: "" },
    employmentType: { type: String, enum: ["PERMANENT", "INTERN"], default: "PERMANENT" },
    internDuration: { type: String, default: "" },
    internStartDate: { type: String, default: "" },
    internEndDate: { type: String, default: "" },
    resetCode: { type: String, default: "" },
    resetCodeExpires: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

if (process.env.NODE_ENV === "development" && mongoose.models.Employee) {
  delete mongoose.models.Employee;
}

export default mongoose.models.Employee ||
  mongoose.model<IEmployee>("Employee", EmployeeSchema);
