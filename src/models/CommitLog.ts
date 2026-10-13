import mongoose, { Schema, Document } from "mongoose";

export interface ICommitLog extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  projectId?: string;
  projectName?: string;
  taskId?: string;
  taskName?: string;
  repository: string;
  commitSha: string;
  commitUrl?: string;
  commitMessage: string;
  verificationStatus: "Pending" | "Verified" | "Invalid";
  verificationNote?: string;
  commitTime: string; // HH:mm format or ISO date string
  workDate: string;   // YYYY-MM-DD in Asia/Colombo
  createdAt?: Date;
  updatedAt?: Date;
}

const CommitLogSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    projectId: { type: String, default: "" },
    projectName: { type: String, default: "" },
    taskId: { type: String, default: "" },
    taskName: { type: String, default: "" },
    repository: { type: String, required: true, index: true },
    commitSha: { type: String, required: true, index: true },
    commitUrl: { type: String, default: "" },
    commitMessage: { type: String, default: "" },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Invalid"],
      default: "Verified",
      index: true,
    },
    verificationNote: { type: String, default: "" },
    commitTime: { type: String, default: "" },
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

if (process.env.NODE_ENV === "development" && mongoose.models.CommitLog) {
  delete mongoose.models.CommitLog;
}

export default mongoose.models.CommitLog ||
  mongoose.model<ICommitLog>("CommitLog", CommitLogSchema);
