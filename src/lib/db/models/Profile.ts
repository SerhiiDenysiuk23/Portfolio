import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';
import { stringList } from './shared';

// Single document holding everything about the person that isn't a project
// or a job. Small, bounded lists are embedded, since they are always read
// together with the profile.

const requiredString = { type: String, required: true, trim: true } as const;

const profileSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main', immutable: true },
    fullName: requiredString,
    cvTitle: requiredString,
    location: requiredString,
    /** e.g. "Open to remote roles or an office in Zhytomyr" */
    cvAvailability: { type: String, trim: true },
    cvSummary: requiredString,
    about: requiredString,
    contacts: {
      email: requiredString,
      phone: requiredString,
      telegram: requiredString,
      linkedin: requiredString,
      github: requiredString,
      website: requiredString,
    },
    /** Portfolio page skill tabs. */
    skills: {
      frontend: stringList,
      backend: stringList,
    },
    /** CV skills, grouped: "Frontend: React, TypeScript, ..." */
    cvSkills: [{ _id: false, name: requiredString, items: stringList }],
    education: [
      {
        _id: false,
        institution: requiredString,
        specialization: { type: String, trim: true },
        period: requiredString,
      },
    ],
    languages: [{ _id: false, name: requiredString, level: requiredString }],
  },
  { timestamps: true },
);

export type ProfileDoc = InferSchemaType<typeof profileSchema>;

export const ProfileModel: Model<ProfileDoc> =
  (models.Profile as Model<ProfileDoc> | undefined) ?? model<ProfileDoc>('Profile', profileSchema);
