import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { ArrowRight, Trash } from '../components/Icons';
import PriceBreakdown from '../components/PriceBreakdown';
import QuantitySelector from '../components/QuantitySelector';
import { useCart } from '../context/CartContext';
import { formatPrice, toppingNames } from '../utils/priceCalculator';

export default function Cart() {
  const { cart, itemCount, subtotal, setLineQuantity, removeLine } = useCart();

  if (cart.length === 0) {
    return (
      <div className="page">
        <div className="container-hug">
          <EmptyState
            title="Your chocolate hug is waiting."
            description="Your cart is empty. Let's find a cup that feels just right."
            actionLabel="Back to the menu"
            actionTo="/menu"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page cart-page">
      <div className="container-hug">
        <header className="page-header">
          <p className="section-label">Almost there</p>
          <h1>Your little collection of hugs.</h1>
          <p>Adjust anything you like. Your order is only confirmed after checkout.</p>
        </header>

        <div className="cart-layout">
          <div className="cart-lines">
            {cart.map((line) => (
              <article className="cart-line" key={line.lineId}>
                <div className="cart-line-art">
                  {line.product.image && <img src={line.product.image} alt="" />}
                </div>
                <div className="cart-line-main">
                  <div className="cart-line-title">
                    <h2>{line.product.name}</h2>
                    <strong>{formatPrice(line.lineTotal)}</strong>
                  </div>
                  <dl className="cart-config-list">
                    <div>
                      <dt>Size</dt>
                      <dd>{line.size}</dd>
                    </div>
                    <div>
                      <dt>Toppings</dt>
                      <dd>{toppingNames(line.toppings).join(', ') || 'None'}</dd>
                    </div>
                    <div>
                      <dt>Extra chocolate</dt>
                      <dd>{line.extraChocolate ? 'Yes' : 'No'}</dd>
                    </div>
                    <div>
                      <dt>Quantity</dt>
                      <dd>{line.quantity}</dd>
                    </div>
                  </dl>
                  {line.notes && (
                    <p className="cart-note">
                      <span>Personal notes:</span> {line.notes}
                    </p>
                  )}
                  <div className="cart-line-controls">
                    <QuantitySelector
                      value={line.quantity}
                      onChange={(value) => setLineQuantity(line.lineId, value)}
                      label={`Quantity for ${line.product.name}`}
                    />
                    <span className="cart-unit-price">{formatPrice(line.unitPrice)} each</span>
                    <button
                      type="button"
                      className="remove-button"
                      onClick={() => removeLine(line.lineId)}
                      aria-label={`Remove ${line.product.name} from cart`}
                    >
                      <Trash size={17} aria-hidden="true" /> Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="cart-summary" aria-label="Order summary">
            <p className="section-label">Order summary</p>
            <h2>All wrapped up</h2>
            <PriceBreakdown
              lines={[
                { label: 'Items', display: String(itemCount) },
                { label: 'Subtotal', value: subtotal }
              ]}
              total={subtotal}
              totalLabel="Grand total"
              note="The final total is confirmed by the kitchen when you place your order."
            />
            <Link to="/checkout" className="btn btn-hug w-100">
              Proceed to Checkout <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/menu" className="btn btn-quiet w-100">
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
