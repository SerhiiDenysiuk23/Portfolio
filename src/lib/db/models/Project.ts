import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const URL_PATTERN = /^https?:\/\/\S+$/;
const urlField = {
  type: String,
  trim: true,
  match: [URL_PATTERN, '{PATH} must be an http(s) URL'] as [RegExp, string],
};

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    // No startDate = undated (older projects). startDate without endDate = ongoing ("present").
    startDate: { type: Date },
    endDate: {
      type: Date,
      validate: {
        validator(this: { startDate?: Date }, endDate?: Date) {
          if (!endDate) return true;
          return !!this.startDate && endDate >= this.startDate;
        },
        message: 'endDate requires a startDate and must not be before it',
      },
    },
    githubLink: urlField,
    deployLink: urlField,
    // Absolute URL or a path under /public, e.g. /media/screenshots/x.png
    screenshotUrl: { type: String, trim: true },
    stack: { type: [{ type: String, trim: true }], default: [] },
    showInCv: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

projectSchema.index({ published: 1, startDate: -1 });

export type ProjectDoc = InferSchemaType<typeof projectSchema>;

export const ProjectModel: Model<ProjectDoc> =
  (models.Project as Model<ProjectDoc> | undefined) ?? model<ProjectDoc>('Project', projectSchema);
