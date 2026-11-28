import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import { ArrowLeft, Lock } from '../components/Icons';
import PriceBreakdown from '../components/PriceBreakdown';
import { useCart } from '../context/CartContext';
import { useCustomer } from '../context/CustomerContext';
import { createOrder } from '../services/orderService';
import { formatPrice, toppingIds, toppingNames, MAX_NOTES_LENGTH } from '../utils/priceCalculator';
import { validateCheckout } from '../utils/validators';

export default function Checkout() {
  const { cart, itemCount, subtotal, clearCart } = useCart();
  const { customerId, lastCustomerName, rememberName } = useCustomer();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: lastCustomerName, phone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setApiError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateCheckout(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (cart.length === 0) {
      setApiError('Your cart is empty. Add a hug before checking out.');
      return;
    }

    const payload = {
      customerId,
      customer: { fullName: form.fullName.trim(), phone: form.phone.trim() },
      notes: form.notes.trim(),
      items: cart.map((line) => ({
        productId: line.product.id,
        size: line.size,
        toppings: toppingIds(line.toppings),
        extraChocolate: line.extraChocolate,
        quantity: line.quantity,
        notes: line.notes
      }))
    };

    setSubmitting(true);
    setApiError('');
    try {
      const order = await createOrder(payload);
      rememberName(form.fullName);
      clearCart();
      navigate(`/order-success/${order.id}`, { state: { order }, replace: true });
    } catch (error) {
      setApiError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="page">
        <div className="container-hug">
          <EmptyState
            title="Nothing to check out yet..."
            description="Add a warm hug to your cart first, then come back here."
            actionLabel="Explore the Menu"
            actionTo="/menu"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page checkout-page">
      <div className="container-hug">
        <Link to="/cart" className="back-link">
          <ArrowLeft size={17} aria-hidden="true" /> Back to your cart
        </Link>
        <header className="page-header">
          <p className="section-label">One last step</p>
          <h1>Let's send your hug to the kitchen.</h1>
          <p>Your price is calculated and confirmed by our kitchen when you place the order.</p>
        </header>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit} noValidate>
            <fieldset disabled={submitting}>
              <legend>Your details</legend>
              <div className="field">
                <label htmlFor="fullName">Full name <span aria-hidden="true">*</span></label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={updateField('fullName')}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                />
                {errors.fullName && <p className="field-error" id="fullName-error">{errors.fullName}</p>}
              </div>
              <div className="field">
                <label htmlFor="phone">Phone number <span className="optional">optional</span></label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={updateField('phone')}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                />
                {errors.phone && <p className="field-error" id="phone-error">{errors.phone}</p>}
              </div>
              <div className="field">
                <label htmlFor="orderNotes">Order notes <span className="optional">optional</span></label>
                <textarea
                  id="orderNotes"
                  name="orderNotes"
                  rows={3}
                  maxLength={MAX_NOTES_LENGTH}
                  placeholder="Anything we should know?"
                  value={form.notes}
                  onChange={updateField('notes')}
                  aria-invalid={Boolean(errors.notes)}
                  aria-describedby={errors.notes ? 'orderNotes-error' : undefined}
                />
                <span className="character-count">{form.notes.length}/{MAX_NOTES_LENGTH}</span>
                {errors.notes && <p className="field-error" id="orderNotes-error">{errors.notes}</p>}
              </div>
            </fieldset>

            {apiError && <ErrorMessage message={apiError} />}

            <button type="submit" className="btn btn-hug checkout-submit" disabled={submitting}>
              {submitting ? 'Sending to the kitchen...' : 'Confirm My Order'}
            </button>
            <p className="checkout-reassurance">
              <Lock size={14} aria-hidden="true" /> Your cart stays safe if anything goes wrong.
            </p>
          </form>

          <aside className="checkout-summary" aria-label="Order summary">
            <p className="section-label">In your hug</p>
            <h2>Before you confirm</h2>
            <ul className="checkout-items">
              {cart.map((line) => (
                <li key={line.lineId}>
                  <div>
                    <strong>
                      {line.quantity} × {line.product.name}
                    </strong>
                    <p>
                      {line.size}
                      {toppingNames(line.toppings).length > 0 ? ` · ${toppingNames(line.toppings).join(', ')}` : ''}
                      {line.extraChocolate ? ' · Extra chocolate' : ''}
                    </p>
                    {line.notes && <p className="item-note">Note: {line.notes}</p>}
                  </div>
                  <span>{formatPrice(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <PriceBreakdown
              lines={[
                { label: 'Subtotal', value: subtotal },
                { label: 'Items', display: String(itemCount) }
              ]}
              total={subtotal}
              totalLabel="Grand total"
              note="The kitchen recalculates the final total using its own prices."
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
