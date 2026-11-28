import { MAX_NOTES_LENGTH } from './priceCalculator';

const PHONE_PATTERN = /^[+()\d\s.-]+$/;

export function isPhoneValid(phone) {
  if (!phone) return true;
  return PHONE_PATTERN.test(phone) && (phone.match(/\d/g) || []).length >= 6;
}

export function validateCheckout({ fullName, phone, notes }) {
  const errors = {};

  if (!fullName || fullName.trim().length < 2) {
    errors.fullName = 'Please tell us your name so we know who to call.';
  } else if (fullName.trim().length > 100) {
    errors.fullName = 'That name is a little too long.';
  }

  if (!isPhoneValid(phone)) {
    errors.phone = 'Use digits, spaces, +, -, ( or ) and include at least 6 digits.';
  }

  if (notes && notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Please keep your note under ${MAX_NOTES_LENGTH} characters.`;
  }

  return errors;
}
