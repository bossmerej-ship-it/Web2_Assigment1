const LEVELS = ['beginner', 'intermediate', 'advanced'];
const MIN_CREDITS = 1;
const MAX_CREDITS = 10;

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const FIELD_RULES = {
  title: {
    required: true,
    isValid: isNonEmptyString,
    message: 'title must be a non-empty string',
  },
  instructor: {
    required: true,
    isValid: isNonEmptyString,
    message: 'instructor must be a non-empty string',
  },
  level: {
    required: true,
    isValid: (value) => LEVELS.includes(value),
    message: `level must be one of: ${LEVELS.join(', ')}`,
  },
  credits: {
    required: false,
    isValid: (value) =>
      Number.isInteger(value) && value >= MIN_CREDITS && value <= MAX_CREDITS,
    message: `credits must be an integer from ${MIN_CREDITS} to ${MAX_CREDITS}`,
  },
};

// Returns every problem found. With partial: true (PATCH) missing fields are allowed.
export function validateCourse(body, { partial = false } = {}) {
  const errors = [];
  for (const [field, rule] of Object.entries(FIELD_RULES)) {
    if (!Object.hasOwn(body, field)) {
      if (rule.required && !partial) errors.push(`${field} is required`);
    } else if (!rule.isValid(body[field])) {
      errors.push(rule.message);
    }
  }
  return errors;
}

// Keeps only the fields of the variant: id, createdAt, updatedAt and unknown fields are dropped.
export function pickCourseFields(body) {
  const fields = {};
  for (const field of Object.keys(FIELD_RULES)) {
    if (Object.hasOwn(body, field)) fields[field] = body[field];
  }
  return fields;
}
