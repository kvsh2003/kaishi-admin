import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  title: string;
  subtitle: string;
  categories: string[];
  tagLabel: string;
  tagColor: string;
  image: string;
  imagePublicId: string;
  description: string;
  link: string;
  date: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    categories: { type: [String], required: true, default: [] },
    tagLabel: { type: String, default: "" },
    tagColor: { type: String, default: "text-purple-600 bg-purple-50 border border-purple-100" },
    image: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    description: { type: String, default: "" },
    link: { type: String, default: "" },
    date: { type: String, required: true },
    viewsCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    viewIps: { type: [String], default: [] },
    likeIps: { type: [String], default: [] },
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

export default mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
