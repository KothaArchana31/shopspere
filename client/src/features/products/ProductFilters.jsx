import { useState } from 'react';
import Button from '../../components/common/Button';
import { useFetch } from '../../hooks/useFetch';
import { capitalize } from '../../utils/format';
import { fetchCategories } from './productService';

/**
 * Search is applied on submit (not per keystroke) to avoid a request for every character.
 * Category applies immediately. The parent owns the actual filter state (in the URL).
 */
function ProductFilters({ search, category, onChange }) {
  const [searchInput, setSearchInput] = useState(search);
  const { data: categories } = useFetch(fetchCategories, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    onChange({ search: searchInput.trim(), category });
  };

  const handleClear = () => {
    setSearchInput('');
    onChange({ search: '', category: '' });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs sm:flex-row"
    >
      <input
        type="search"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        placeholder="Search products..."
        aria-label="Search products"
        className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
      />
      <select
        value={category}
        onChange={(event) => onChange({ search: searchInput.trim(), category: event.target.value })}
        aria-label="Filter by category"
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
      >
        <option value="">All categories</option>
        {(categories ?? []).map((name) => (
          <option key={name} value={name}>
            {capitalize(name)}
          </option>
        ))}
      </select>
      <Button type="submit">Search</Button>
      {(search || category) && (
        <Button variant="secondary" onClick={handleClear}>
          Clear
        </Button>
      )}
    </form>
  );
}

export default ProductFilters;
