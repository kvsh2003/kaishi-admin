import mongoose, { Schema, Document } from "mongoose";

export interface IMainTask {
  _id?: string;
  title: string;
  description?: string;
  status?: string;
  targetDate?: string;
  assignedEmployees?: string[];
}

export interface IOngoingProject extends Document {
  title: string;
  description: string;
  assignedEmployees: string[]; // Employee IDs or emails
  mainTasks?: IMainTask[];
  status: "On track" | "At risk" | "Completed" | "On hold";
  progress: number;
  myRole: string;
  nextMilestone: string;
  milestoneDate: string;
  githubRepo: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const OngoingProjectSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    assignedEmployees: [{ type: String }], // Employee IDs/Emails
    mainTasks: [
      {
        title: { type: String, required: true },
        description: { type: String, default: "" },
        status: { type: String, default: "In Progress" },
        targetDate: { type: String, default: "" },
        assignedEmployees: [{ type: String }],
      },
    ],
    status: {
      type: String,
      enum: ["On track", "At risk", "Completed", "On hold"],
      default: "On track",
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    myRole: { type: String, default: "Developer" },
    nextMilestone: { type: String, default: "V1.0 Release" },
    milestoneDate: { type: String, default: "" },
    githubRepo: { type: String, default: "" },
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

if (process.env.NODE_ENV === "development" && mongoose.models.OngoingProject) {
  delete mongoose.models.OngoingProject;
}

export default mongoose.models.OngoingProject ||
  mongoose.model<IOngoingProject>("OngoingProject", OngoingProjectSchema);
