'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth-guard';
import { connectToDatabase } from '@/lib/db/connect';
import { ProfileModel } from '@/lib/db/models/Profile';
import { revalidatePublicPages } from '@/lib/admin/queries';
import { toFieldErrors, type FormState } from '@/lib/admin/form-state';
import { profileSchema, readProfileForm, type ProfileFormValues } from '@/lib/admin/schemas';

type ProfileFormState = FormState<ProfileFormValues>;

export async function updateProfile(prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  await requireAdmin();
  const attempt = prev.attempt + 1;
  const values = readProfileForm(formData);

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { attempt, values, error: 'Please fix the highlighted fields.', fieldErrors: toFieldErrors(parsed.error) };
  }

  await connectToDatabase();
  // `$set` ignores undefined values, so a cleared optional field must be unset explicitly.
  const { cvAvailability, ...rest } = parsed.data;
  const update = cvAvailability
    ? { $set: { ...rest, cvAvailability } }
    : { $set: rest, $unset: { cvAvailability: 1 as const } };
  const result = await ProfileModel.updateOne({ key: 'main' }, update, { runValidators: true });
  if (result.matchedCount === 0) {
    return { attempt, values, error: 'Profile not found in the database. Run `npm run seed` first.' };
  }

  revalidatePublicPages();
  revalidatePath('/admin/profile');
  // No `values`: the form re-mounts with the freshly saved data from the page.
  return { attempt, success: 'Profile saved. The site and CV are updated.' };
}
