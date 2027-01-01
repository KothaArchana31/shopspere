import FormField from '../../components/common/FormField';

const FIELDS = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { name: 'address', label: 'Address', autoComplete: 'street-address', className: 'sm:col-span-2' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'postalCode', label: 'Postal code', autoComplete: 'postal-code' },
  { name: 'country', label: 'Country', autoComplete: 'country-name' },
];

/** Controlled shipping address fields; the checkout page owns the values and errors. */
function ShippingForm({ values, errors, onChange }) {
  const handleChange = (event) => onChange({ ...values, [event.target.name]: event.target.value });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map((field) => (
        <FormField
          key={field.name}
          {...field}
          value={values[field.name]}
          onChange={handleChange}
          error={errors[field.name]}
          required
        />
      ))}
    </div>
  );
}

export default ShippingForm;
