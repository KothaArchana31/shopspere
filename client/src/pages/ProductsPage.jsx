import { useSearchParams } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import ProductGrid from '../components/products/ProductGrid';
import ProductFilters from '../features/products/ProductFilters';
import { fetchProducts } from '../features/products/productService';
import { useFetch } from '../hooks/useFetch';

const PAGE_SIZE = 12;

/** Filters live in the URL so results are shareable and survive refresh/back navigation. */
function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category') ?? '';
  const page = Number(searchParams.get('page')) || 1;

  const { data, loading, error, reload } = useFetch(
    () =>
      fetchProducts({
        search: search || undefined,
        category: category || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [search, category, page],
  );

  const updateParams = (next) => {
    const params = { search, category, page: String(page), ...next };
    setSearchParams(Object.fromEntries(Object.entries(params).filter(([, value]) => value)));
  };

  const products = data?.products ?? [];
  const total = data?.pagination?.total;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 px-6 py-7 text-white shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            ShopSphere Catalog
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Explore Products</h1>
          <p className="mt-1 text-sm text-slate-300">
            Browse curated items with instant search, category filtering, and Cash on Delivery.
          </p>
        </div>
        {typeof total === 'number' && (
          <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-indigo-100">
            {total} {total === 1 ? 'product' : 'products'} available
          </span>
        )}
      </div>

      <ProductFilters
        key={search}
        search={search}
        category={category}
        onChange={(filters) => updateParams({ ...filters, page: '' })}
      />

      {error && (
        <Alert
          action={
            <Button variant="secondary" onClick={reload}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {loading && !data && <Loader label="Loading products..." />}
      {!error && data && products.length === 0 && (
        <EmptyState title="No products found">Try a different search or category.</EmptyState>
      )}

      {products.length > 0 && (
        <div
          className={`rounded-2xl border border-indigo-300/60 bg-slate-900/10 p-6 shadow-inner transition-opacity ${
            loading ? 'opacity-60' : ''
          }`}
        >
          <ProductGrid products={products} />
          <Pagination
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
          />
        </div>
      )}
    </section>
  );
}

export default ProductsPage;
