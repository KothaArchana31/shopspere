import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';

function NotFoundPage() {
  return (
    <EmptyState title="Page not found">
      <Link to="/" className="font-medium text-slate-900 underline">
        Go to products
      </Link>
    </EmptyState>
  );
}

export default NotFoundPage;
