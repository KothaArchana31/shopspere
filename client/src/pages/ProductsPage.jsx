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

  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold">Products</h1>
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
        <div className={loading ? 'opacity-60 transition-opacity' : ''}>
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
