import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container-hug">
        <EmptyState
          title="This page went for a chocolate break."
          description="The page you were looking for is not here. Let's get you back to something warm."
          actionLabel="Back to Home"
          actionTo="/"
        />
      </div>
    </div>
  );
}
