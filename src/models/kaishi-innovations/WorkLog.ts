import mongoose, { Schema, Document } from "mongoose";

export interface IWorkLog extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  projectName: string;
  taskId?: string;
  taskTitle?: string;
  description: string;
  startTime: string; // HH:mm format e.g. "10:00"
  endTime: string;   // HH:mm format e.g. "13:00"
  durationMinutes: number;
  breakTime?: string;
  blockers?: string;
  workDate: string;  // YYYY-MM-DD in Asia/Colombo
  createdAt?: Date;
  updatedAt?: Date;
}

const WorkLogSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    projectName: { type: String, required: true, index: true },
    taskId: { type: String, default: "" },
    taskTitle: { type: String, default: "" },
    description: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    durationMinutes: { type: Number, required: true, default: 0 },
    breakTime: { type: String, default: "" },
    blockers: { type: String, default: "" },
    workDate: { type: String, required: true, index: true },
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

if (process.env.NODE_ENV === "development" && mongoose.models.WorkLog) {
  delete mongoose.models.WorkLog;
}


export default mongoose.models.WorkLog ||
  mongoose.model<IWorkLog>("WorkLog", WorkLogSchema);
