import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getMenu } from '../services/menuService';

export default function Menu() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getMenu()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div className="page menu-page">
      <div className="container-hug">
        <header className="menu-intro">
          <div>
            <p className="section-label">Our little menu</p>
            <h1>Four ways to hug yourself.</h1>
          </div>
          <p className="menu-intro-copy">
            Every cup starts with a trusted recipe. The rest is entirely up to you. Pick a flavour, then make it yours.
          </p>
        </header>

        {loading && <LoadingSpinner label="Pouring the menu..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={() => setAttempt((value) => value + 1)} />}
        {!loading && !error && (
          <div className="product-list">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}

        <aside className="menu-footnote">
          <p>All prices are in Tunisian dinars. Your final price is confirmed by our kitchen when you order.</p>
          <Link to="/cart" className="text-button">
            Take a look at your cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
