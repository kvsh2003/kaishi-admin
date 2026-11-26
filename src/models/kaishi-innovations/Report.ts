import mongoose, { Schema, Document } from "mongoose";

export interface IReport extends Document {
  reportType: "DAILY" | "MONTHLY" | "CUSTOM";
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  periodIdentifier: string;
  startDate: string;
  endDate: string;
  reportTitle: string;
  status: "DRAFT" | "SUBMITTED" | "APPROVED" | "CHANGES_REQUESTED";
  version: number;
  userInputs: Record<string, any>;
  polishedInputs: Record<string, any>;
  dbSnapshot: Record<string, any>;
  internSignature?: string;
  internSignedAt?: Date | null;
  ctoSignature?: string | null;
  ctoSeal?: string | null;
  ctoDecision: "PENDING" | "APPROVED" | "CHANGES_REQUESTED";
  ctoComments?: string;
  approvedAt?: Date | null;
  approvedBy?: string;
  verificationToken: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ReportSchema: Schema = new Schema(
  {
    reportType: {
      type: String,
      enum: ["DAILY", "MONTHLY", "CUSTOM"],
      required: true,
      index: true,
    },
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    periodIdentifier: { type: String, required: true, index: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reportTitle: { type: String, required: true },
    status: {
      type: String,
      enum: ["DRAFT", "SUBMITTED", "APPROVED", "CHANGES_REQUESTED"],
      default: "SUBMITTED",
      index: true,
    },
    version: { type: Number, default: 1 },
    userInputs: { type: Schema.Types.Mixed, default: {} },
    polishedInputs: { type: Schema.Types.Mixed, default: {} },
    dbSnapshot: { type: Schema.Types.Mixed, default: {} },
    internSignature: { type: String, default: "" },
    internSignedAt: { type: Date, default: null },
    ctoSignature: { type: String, default: null },
    ctoSeal: { type: String, default: null },
    ctoDecision: {
      type: String,
      enum: ["PENDING", "APPROVED", "CHANGES_REQUESTED"],
      default: "PENDING",
    },
    ctoComments: { type: String, default: "" },
    approvedAt: { type: Date, default: null },
    approvedBy: { type: String, default: "" },
    verificationToken: { type: String, required: true, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.reportId = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

if (process.env.NODE_ENV === "development" && mongoose.models.Report) {
  delete mongoose.models.Report;
}

export default mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema);
