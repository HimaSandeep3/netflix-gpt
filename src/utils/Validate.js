const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_REGEX = /^[\p{L}\p{M}\s'\u2019.-]+$/u;
const PASSWORD_REGEX = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;

export const PASSWORD_RULES =
  "At least 8 characters, with an uppercase letter, a lowercase letter and a number";

export const validateEmail = (email) =>
  EMAIL_REGEX.test(email) ? null : "Invalid Email";

// Password rules apply at sign-up only; Firebase verifies the password at sign-in
export const validateSignIn = (email, password) =>
  validateEmail(email) ?? (password ? null : "Password is required");

export const validateSignUp = (email, password, fullName) => {
  if (!fullName.trim()) {
    return "Full Name is required";
  }
  if (!NAME_REGEX.test(fullName)) {
    return "Full Name can only contain letters, spaces, apostrophes, dots and hyphens";
  }
  return (
    validateEmail(email) ??
    (PASSWORD_REGEX.test(password) ? null : `Invalid Password. ${PASSWORD_RULES}.`)
  );
};
