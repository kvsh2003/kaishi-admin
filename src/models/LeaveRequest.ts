import mongoose, { Schema, Document } from "mongoose";

export interface ILeaveRequest extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  leaveType: "CASUAL" | "SICK" | "NORMAL" | "HALF_DAY" | "OTHER" | "UNEXPECTED LEAVE" | string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "UNEXPECTED";
  isUnexpected?: boolean;
  driveUrl?: string;
  isQuotaExceeded?: boolean;
  adminNote?: string;
  appliedAt?: Date;
  reviewedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const LeaveRequestSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true },
    employeeName: { type: String, required: true },
    leaveType: {
      type: String,
      default: "NORMAL",
    },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reason: { type: String, default: "" },
    driveUrl: { type: String, default: "" },
    isQuotaExceeded: { type: Boolean, default: false },
    isUnexpected: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "UNEXPECTED"],
      default: "PENDING",
      index: true,
    },
    adminNote: { type: String, default: "" },
    appliedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date, default: null },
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

LeaveRequestSchema.index({ employeeEmail: 1, startDate: 1 });
LeaveRequestSchema.index({ createdAt: -1 });

if (process.env.NODE_ENV === "development" && mongoose.models.LeaveRequest) {
  delete mongoose.models.LeaveRequest;
}

export default mongoose.models.LeaveRequest ||
  mongoose.model<ILeaveRequest>("LeaveRequest", LeaveRequestSchema);
