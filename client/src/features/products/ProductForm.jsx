import { useState } from 'react';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import FormField from '../../components/common/FormField';
import { getErrorMessage, getFieldErrors } from '../../utils/errors';

const EMPTY_PRODUCT = { name: '', description: '', price: '', category: '', image: '', stock: '' };

function toFormValues(product) {
  if (!product) return EMPTY_PRODUCT;
  return {
    name: product.name,
    description: product.description,
    price: String(product.price),
    category: product.category,
    image: product.image ?? '',
    stock: String(product.stock),
  };
}

/** Admin create/edit form. `onSubmit` receives the payload and performs the API call. */
function ProductForm({ product, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => toFormValues(product));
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
      await onSubmit({ ...values, price: Number(values.price), stock: Number(values.stock) });
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  const field = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    error: fieldErrors[name],
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Alert>{error}</Alert>
      <FormField label="Name" required {...field('name')} />
      <FormField label="Description" as="textarea" rows={4} required {...field('description')} />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Price (INR)" type="number" min="0" step="0.01" {...field('price')} />
        <FormField label="Stock" type="number" min="0" step="1" {...field('stock')} />
        <FormField label="Category" placeholder="e.g. electronics" {...field('category')} />
      </div>
      <FormField label="Image URL" type="url" placeholder="https://..." {...field('image')} />
      <Button type="submit" loading={submitting}>
        {submitLabel}
      </Button>
    </form>
  );
}

export default ProductForm;
