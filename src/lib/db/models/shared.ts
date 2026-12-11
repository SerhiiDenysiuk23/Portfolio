// Schema building blocks shared by the models.

const URL_PATTERN = /^https?:\/\/\S+$/;

export const urlField = {
  type: String,
  trim: true,
  match: [URL_PATTERN, '{PATH} must be an http(s) URL'] as [RegExp, string],
};

/** No startDate = undated. startDate without endDate = ongoing ("present"). */
export const dateRangeFields = {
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
};

export const stringList = { type: [{ type: String, trim: true }], default: [] };
