import mongoose, { Schema, Document } from "mongoose";

export interface ITaskItem extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  projectName: string;
  mainTaskId?: string;
  mainTaskTitle?: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  status: "To Do" | "Doing" | "Blocked" | "Done";
  dueDate?: string;
  assignee?: string;
  avatarBg?: string;
  blockedReason?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const TaskItemSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true },
    employeeName: { type: String, required: true },
    projectName: { type: String, default: "General Task", index: true },
    mainTaskId: { type: String, default: "" },
    mainTaskTitle: { type: String, default: "" },
    title: { type: String, required: true },
    priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
    status: { type: String, enum: ["To Do", "Doing", "Blocked", "Done"], default: "To Do", index: true },
    dueDate: { type: String, default: "" },
    assignee: { type: String, default: "" },
    avatarBg: { type: String, default: "bg-blue-600" },
    blockedReason: { type: String, default: "" },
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

export default mongoose.models.TaskItem ||
  mongoose.model<ITaskItem>("TaskItem", TaskItemSchema);
