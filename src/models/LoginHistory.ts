import mongoose, { Schema, Document } from "mongoose";

export interface ILoginHistory extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  role: string;
  position?: string;
  loginAt: Date;
  ipAddress?: string;
}

const LoginHistorySchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true },
    employeeEmail: { type: String, required: true },
    employeeName: { type: String, required: true },
    role: { type: String, default: "EMPLOYEE" },
    position: { type: String, default: "" },
    loginAt: { type: Date, default: Date.now },
    ipAddress: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV === "development" && mongoose.models.LoginHistory) {
  delete mongoose.models.LoginHistory;
}

export default mongoose.models.LoginHistory ||
  mongoose.model<ILoginHistory>("LoginHistory", LoginHistorySchema);
