/** Extracts a user-friendly message from an Axios error using the API's { message } envelope. */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request && !error.response) return 'Cannot reach the server. Please try again.';
  return error.message || 'Something went wrong';
}

/** Converts the API's validation errors ([{ field, message }]) into { field: message }. */
export function getFieldErrors(error) {
  const errors = error.response?.data?.errors;
  if (!Array.isArray(errors)) return {};
  return Object.fromEntries(
    errors.filter((e) => e.field).map((e) => [e.field.split('.').pop(), e.message]),
  );
}
