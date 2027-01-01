import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import FormField from '../../components/common/FormField';
import { useAuthStore } from '../../store/authStore';
import { getErrorMessage, getFieldErrors } from '../../utils/errors';

/**
 * Shared form for login and register. `fields` decides which inputs render,
 * and `submit` is the API call; on success the session is stored and onSuccess runs.
 */
function AuthForm({ title, fields, submit, submitLabel, footer, onSuccess }) {
  const setSession = useAuthStore((state) => state.setSession);
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((field) => [field.name, ''])),
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setValues((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      const session = await submit(values);
      setSession(session);
      onSuccess();
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-8">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert>{error}</Alert>
        {fields.map((field) => (
          <FormField
            key={field.name}
            {...field}
            value={values[field.name]}
            onChange={handleChange}
            error={fieldErrors[field.name]}
            required
          />
        ))}
        <Button type="submit" loading={submitting} className="w-full">
          {submitLabel}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        {footer.text}{' '}
        <Link to={footer.to} className="font-medium text-slate-900 underline">
          {footer.linkLabel}
        </Link>
      </p>
    </div>
  );
}

export default AuthForm;
