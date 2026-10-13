import mongoose, { Schema, Document } from "mongoose";

export interface IBreak {
  _id?: string;
  startTime: Date;
  endTime?: Date | null;
}

export interface IAuditLog {
  action: string;
  performedBy: string;
  reason?: string;
  timestamp: Date;
  details?: string;
}

export interface ICorrectionRequest {
  requestedInTime?: Date | null;
  requestedOutTime?: Date | null;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedAt: Date;
  reviewedAt?: Date | null;
  adminNote?: string;
}

export interface IAttendance extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  workDate: string; // YYYY-MM-DD in Asia/Colombo
  checkInTime?: Date | null;
  checkOutTime?: Date | null;
  breaks: IBreak[];
  status: "IN_PROGRESS" | "COMPLETED" | "MISSING_CHECKOUT";
  approvedSelfStudyMinutes: number;
  selfStudyStartTime?: Date | null;
  selfStudyEndTime?: Date | null;
  correctionRequest?: ICorrectionRequest | null;
  auditLog: IAuditLog[];
  createdAt?: Date;
  updatedAt?: Date;
}

const BreakSchema = new Schema({
  startTime: { type: Date, required: true },
  endTime: { type: Date, default: null },
});

const AuditLogSchema = new Schema({
  action: { type: String, required: true },
  performedBy: { type: String, required: true },
  reason: { type: String, default: "" },
  timestamp: { type: Date, default: Date.now },
  details: { type: String, default: "" },
});

const CorrectionRequestSchema = new Schema({
  requestedInTime: { type: Date, default: null },
  requestedOutTime: { type: Date, default: null },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ["PENDING", "APPROVED", "REJECTED"],
    default: "PENDING",
  },
  requestedAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date, default: null },
  adminNote: { type: String, default: "" },
});

const AttendanceSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true },
    employeeName: { type: String, required: true },
    workDate: { type: String, required: true, index: true },
    checkInTime: { type: Date, default: null },
    checkOutTime: { type: Date, default: null },
    breaks: [BreakSchema],
    status: {
      type: String,
      enum: ["IN_PROGRESS", "COMPLETED", "MISSING_CHECKOUT"],
      default: "IN_PROGRESS",
    },
    approvedSelfStudyMinutes: { type: Number, default: 0 },
    selfStudyStartTime: { type: Date, default: null },
    selfStudyEndTime: { type: Date, default: null },
    correctionRequest: { type: CorrectionRequestSchema, default: null },
    auditLog: [AuditLogSchema],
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

AttendanceSchema.index({ employeeId: 1, workDate: 1 }, { unique: true });

if (process.env.NODE_ENV === "development" && mongoose.models.Attendance) {
  delete mongoose.models.Attendance;
}

export default mongoose.models.Attendance ||
  mongoose.model<IAttendance>("Attendance", AttendanceSchema);
