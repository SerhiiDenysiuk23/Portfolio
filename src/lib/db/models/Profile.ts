import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

// Single document holding everything about the person that isn't a project.
// Small, bounded lists (skills, education, languages) are embedded, since they
// are always read together with the profile.

const requiredString = { type: String, required: true, trim: true } as const;
const stringList = { type: [{ type: String, trim: true }], default: [] };

const profileSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main', immutable: true },
    fullName: requiredString,
    cvTitle: requiredString,
    location: requiredString,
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
    skills: {
      frontend: stringList,
      backend: stringList,
      cv: stringList,
    },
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
