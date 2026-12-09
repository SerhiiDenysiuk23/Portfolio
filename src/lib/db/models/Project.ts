import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';
import { dateRangeFields, stringList, urlField } from './shared';

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    /** Shown on the portfolio cards. */
    description: { type: String, required: true, trim: true },
    ...dateRangeFields,
    githubLink: urlField,
    deployLink: urlField,
    // Absolute URL or a path under /public, e.g. /media/screenshots/x.png
    screenshotUrl: { type: String, trim: true },
    stack: stringList,
    showInCv: { type: Boolean, default: false },
    /** Shorter text for the CV; falls back to `description`. */
    cvDescription: { type: String, trim: true },
    /** Listed in one "Earlier" line in the CV instead of a full entry. */
    cvCompact: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

projectSchema.index({ published: 1, startDate: -1 });

export type ProjectDoc = InferSchemaType<typeof projectSchema>;

export const ProjectModel: Model<ProjectDoc> =
  (models.Project as Model<ProjectDoc> | undefined) ?? model<ProjectDoc>('Project', projectSchema);
