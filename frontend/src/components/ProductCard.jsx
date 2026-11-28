import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from './Icons';
import { formatPrice } from '../utils/priceCalculator';

export default function ProductCard({ product, index }) {
  return (
    <article className={`product-card${index % 2 === 1 ? ' is-reversed' : ''}`}>
      <div className="product-art">
        <span className="product-number" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-stamp" style={{ '--stamp': product.accent }}>
          {product.label}
        </span>
      </div>
      <div className="product-copy">
        <div className="product-heading">
          <h2>{product.name}</h2>
          <span className="product-price">{formatPrice(product.basePrice)}</span>
        </div>
        <p className="product-description">{product.description}</p>
        <div className="product-meta">
          {product.available ? (
            <span className="availability">
              <Check size={15} aria-hidden="true" /> Available today
            </span>
          ) : (
            <span className="availability unavailable">Sold out for today</span>
          )}
          <span className="product-doodle" aria-hidden="true">
            ~ ~ ~
          </span>
        </div>
        {product.available ? (
          <Link to={`/product/${product.id}`} className="btn btn-outline-hug product-button">
            Customize <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        ) : (
          <span className="product-button disabled-note">Come back tomorrow</span>
        )}
      </div>
    </article>
  );
}
