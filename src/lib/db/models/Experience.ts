import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';
import { dateRangeFields, stringList } from './shared';

// A job / contract in the CV's "Experience" section.
const experienceSchema = new Schema(
  {
    company: { type: String, required: true, trim: true },
    /** e.g. "outstaffed to Yembo" */
    companyNote: { type: String, trim: true },
    role: { type: String, required: true, trim: true },
    /** e.g. "Full-time, office · Zhytomyr" or "Freelance" */
    employment: { type: String, trim: true },
    ...dateRangeFields,
    /** One or two sentences about the company / product. */
    description: { type: String, trim: true },
    /** Achievements. "**Lead-in:** text" renders the lead-in in bold. */
    bullets: stringList,
    /** Technologies used in this job, shown as one "Stack:" line. */
    stack: stringList,
    showInCv: { type: Boolean, default: true },
  },
  { timestamps: true },
);

experienceSchema.index({ showInCv: 1, startDate: -1 });

export type ExperienceDoc = InferSchemaType<typeof experienceSchema>;

export const ExperienceModel: Model<ExperienceDoc> =
  (models.Experience as Model<ExperienceDoc> | undefined) ?? model<ExperienceDoc>('Experience', experienceSchema);
