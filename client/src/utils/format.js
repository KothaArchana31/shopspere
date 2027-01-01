const currencyFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const dateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatCurrency = (value) => currencyFormatter.format(value ?? 0);

export const formatDate = (value) => dateFormatter.format(new Date(value));

export const capitalize = (value = '') => value.charAt(0).toUpperCase() + value.slice(1);
