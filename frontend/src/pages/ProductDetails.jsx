import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { ArrowLeft, Check } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import QuantitySelector from '../components/QuantitySelector';
import { useCart } from '../context/CartContext';
import { getProduct, getToppings } from '../services/menuService';
import {
  calculateLine,
  EXTRA_CHOCOLATE_PRICE,
  formatPrice,
  MAX_NOTES_LENGTH,
  SIZE_OPTIONS
} from '../utils/priceCalculator';

function createLineId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function ProductDetails() {
  const { id } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const [size, setSize] = useState('Medium');
  const [toppingIds, setToppingIds] = useState([]);
  const [extraChocolate, setExtraChocolate] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setProduct(null);
    setToppings([]);
    setSize('Medium');
    setToppingIds([]);
    setExtraChocolate(false);
    setQuantity(1);
    setNotes('');
    setAdded(false);

    Promise.all([getProduct(id), getToppings()])
      .then(([productData, toppingData]) => {
        if (active) {
          setProduct(productData);
          setToppings(toppingData);
        }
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
  }, [id, attempt]);

  const selectedToppings = useMemo(
    () => toppings.filter((topping) => toppingIds.includes(topping.id)),
    [toppings, toppingIds]
  );

  const pricing = useMemo(
    () =>
      product
        ? calculateLine(product, { size, toppings: selectedToppings, extraChocolate, quantity })
        : null,
    [product, size, selectedToppings, extraChocolate, quantity]
  );

  const toggleTopping = (toppingId) => {
    setAdded(false);
    setToppingIds((current) =>
      current.includes(toppingId) ? current.filter((entry) => entry !== toppingId) : [...current, toppingId]
    );
  };

  const handleAddToCart = () => {
    if (!product || !pricing || !product.available) return;

    addItem({
      lineId: createLineId(),
      product: { id: product.id, name: product.name, basePrice: product.basePrice, image: product.image },
      size,
      toppings: selectedToppings,
      extraChocolate,
      quantity,
      notes: notes.trim(),
      unitPrice: pricing.unitPrice,
      lineTotal: pricing.lineTotal
    });

    setAdded(true);
  };

  return (
    <div className="page custom-page">
      <div className="container-hug">
        <Link to="/menu" className="back-link">
          <ArrowLeft size={17} aria-hidden="true" /> Back to the menu
        </Link>

        {loading && <LoadingSpinner label="Getting your cup ready..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={() => setAttempt((value) => value + 1)} />}

        {!loading && !error && product && (
          <>
            <header className="custom-header">
              <div className="custom-header-copy">
                <p className="section-label">Make it yours</p>
                <h1>{product.name}</h1>
                <p>{product.description}</p>
              </div>
              <img className="custom-product-image" src={product.image} alt={product.name} />
            </header>

            <div className="custom-layout">
              <div className="custom-options">
                <fieldset className="option-block">
                  <legend>
                    <span>01</span> Choose your size
                  </legend>
                  <div className="option-grid three-up">
                    {SIZE_OPTIONS.map((option) => (
                      <label key={option.id} className={`option-card${size === option.id ? ' is-selected' : ''}`}>
                        <input
                          type="radio"
                          name="size"
                          value={option.id}
                          checked={size === option.id}
                          onChange={() => {
                            setAdded(false);
                            setSize(option.id);
                          }}
                        />
                        <span className="option-title">{option.label}</span>
                        <span className="option-hint">{option.hint}</span>
                        <span className="option-price">
                          {option.price === 0 ? 'Included' : `+${formatPrice(option.price)}`}
                        </span>
                        {size === option.id && <Check size={16} className="option-check" aria-hidden="true" />}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="option-block">
                  <legend>
                    <span>02</span> Pick your toppings
                  </legend>
                  <p className="option-help">Choose as many as you like.</p>
                  <div className="option-grid topping-grid">
                    {toppings.map((topping) => {
                      const selected = toppingIds.includes(topping.id);
                      return (
                        <label key={topping.id} className={`topping-option${selected ? ' is-selected' : ''}`}>
                          <input type="checkbox" checked={selected} onChange={() => toggleTopping(topping.id)} />
                          <span className="topping-check" aria-hidden="true">
                            {selected && <Check size={14} />}
                          </span>
                          <span className="topping-name">{topping.name}</span>
                          <span className="topping-price">+{formatPrice(topping.price)}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="option-block">
                  <legend>
                    <span>03</span> The little extras
                  </legend>
                  <label className={`extra-option${extraChocolate ? ' is-selected' : ''}`}>
                    <input
                      type="checkbox"
                      checked={extraChocolate}
                      onChange={(event) => {
                        setAdded(false);
                        setExtraChocolate(event.target.checked);
                      }}
                    />
                    <span className="topping-check" aria-hidden="true">
                      {extraChocolate && <Check size={14} />}
                    </span>
                    <span>
                      <strong>Extra chocolate</strong>
                      <small>An extra ribbon of melted chocolate.</small>
                    </span>
                    <span className="topping-price">+{formatPrice(EXTRA_CHOCOLATE_PRICE)}</span>
                  </label>

                  <div className="quantity-block">
                    <span id="quantity-label">Quantity</span>
                    <QuantitySelector
                      value={quantity}
                      onChange={(value) => {
                        setAdded(false);
                        setQuantity(value);
                      }}
                      label="Quantity"
                    />
                  </div>

                  <div className="notes-block">
                    <label htmlFor="item-notes">Personal notes</label>
                    <textarea
                      id="item-notes"
                      value={notes}
                      maxLength={MAX_NOTES_LENGTH}
                      placeholder="Any special request? Tell us how you like your chocolate."
                      onChange={(event) => {
                        setAdded(false);
                        setNotes(event.target.value);
                      }}
                      rows={3}
                    />
                    <span className="character-count">
                      {notes.length}/{MAX_NOTES_LENGTH}
                    </span>
                  </div>
                </fieldset>
              </div>

              <aside className="custom-summary" aria-label="Price breakdown">
                <p className="section-label">Your cup so far</p>
                <h2>Price breakdown</h2>
                <div className="price-breakdown">
                  <dl>
                    <div className="price-row">
                      <dt>{product.name}</dt>
                      <dd>{formatPrice(product.basePrice)}</dd>
                    </div>
                    <div className="price-row">
                      <dt>{pricing.size.label}</dt>
                      <dd>{pricing.sizePrice === 0 ? 'Included' : `+${formatPrice(pricing.sizePrice)}`}</dd>
                    </div>
                    {pricing.toppings.map((topping) => (
                      <div className="price-row" key={topping.id}>
                        <dt>{topping.name}</dt>
                        <dd>+{formatPrice(topping.price)}</dd>
                      </div>
                    ))}
                    {pricing.extraChocolate && (
                      <div className="price-row">
                        <dt>Extra chocolate</dt>
                        <dd>+{formatPrice(EXTRA_CHOCOLATE_PRICE)}</dd>
                      </div>
                    )}
                  </dl>
                </div>
                <div className="price-total">
                  <span>Unit price</span>
                  <strong>{formatPrice(pricing.unitPrice)}</strong>
                </div>
                <p className="quantity-note">Quantity: {quantity}</p>
                <div className="price-total">
                  <span>Total</span>
                  <strong>{formatPrice(pricing.lineTotal)}</strong>
                </div>
                <button type="button" className="btn btn-hug add-to-cart" onClick={handleAddToCart}>
                  Add to Cart
                </button>
                {added && (
                  <p className="add-confirmation" role="status">
                    Added to your cart. <Link to="/cart">View cart</Link>
                  </p>
                )}
                <p className="summary-reassurance">Nothing is confirmed until you check out.</p>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
