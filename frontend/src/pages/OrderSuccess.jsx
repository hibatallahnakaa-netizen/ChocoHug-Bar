import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import { Check } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import OrderStatus from '../components/OrderStatus';
import { useCustomer } from '../context/CustomerContext';
import { getOrder } from '../services/orderService';
import { formatPrice, toppingNames } from '../utils/priceCalculator';
import { formatDate } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();
  const { customerId } = useCustomer();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getOrder(id, customerId)
      .then((data) => {
        if (active) setOrder(data);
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
  }, [id, customerId, attempt]);

  if (loading) {
    return (
      <div className="page">
        <div className="container-hug">
          <LoadingSpinner label="Finding your order..." />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page">
        <div className="container-hug confirmation-narrow">
          <ErrorMessage
            message={error || 'We could not find that order.'}
            onRetry={() => setAttempt((value) => value + 1)}
          />
          <Link to="/orders" className="btn btn-outline-hug">
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page success-page">
      <div className="container-hug confirmation-narrow">
        <div className="success-banner">
          <span className="success-icon" aria-hidden="true">
            <Check size={30} />
          </span>
          <p className="section-label">Order received</p>
          <h1>Your chocolate hug is on its way!</h1>
          <p>Thank you, {order.customer.fullName}. We have sent your cup to the kitchen.</p>
        </div>

        <article className="confirmation-card">
          <header className="confirmation-head">
            <div>
              <span className="order-overline">Order number</span>
              <h2>{order.orderNumber}</h2>
            </div>
            <OrderStatus status={order.status} />
          </header>
          <dl className="confirmation-facts">
            <div>
              <dt>Placed on</dt>
              <dd>{formatDate(order.createdAt)}</dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>{order.customer.fullName}</dd>
            </div>
            {order.customer.phone && (
              <div>
                <dt>Phone</dt>
                <dd>{order.customer.phone}</dd>
              </div>
            )}
          </dl>

          <h3 className="confirmation-subhead">What you ordered</h3>
          <ul className="confirmation-items">
            {order.items.map((item, index) => (
              <li key={`${item.productId}-${index}`}>
                <div>
                  <strong>
                    {item.quantity} × {item.productName}
                  </strong>
                  <p>
                    {item.size}
                    {item.toppings.length > 0 ? ` · ${toppingNames(item.toppings).join(', ')}` : ''}
                    {item.extraChocolate ? ' · Extra chocolate' : ''}
                  </p>
                  {item.notes && <p className="item-note">Personal notes: {item.notes}</p>}
                </div>
                <span>{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          {order.notes && (
            <p className="order-note">
              <span>Order notes:</span> {order.notes}
            </p>
          )}

          <div className="confirmation-total">
            <span>Total</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
          <div className="confirmation-status-line">
            <span>Order status</span>
            <OrderStatus status={order.status} />
          </div>
        </article>

        <div className="confirmation-actions">
          <Link to="/orders" className="btn btn-hug">
            View My Orders
          </Link>
          <Link to="/" className="btn btn-quiet">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
