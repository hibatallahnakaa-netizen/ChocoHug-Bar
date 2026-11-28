import { useState } from 'react';
import { formatPrice, toppingNames } from '../utils/priceCalculator';
import { formatDate, orderProductSummary } from '../utils/format';
import { ChevronDown, ChevronUp } from './Icons';
import OrderStatus from './OrderStatus';

export default function OrderCard({ order, onCancel, cancelBusy }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="order-card">
      <div className="order-card-head">
        <div>
          <span className="order-overline">Your order</span>
          <h3>{order.orderNumber}</h3>
          <p className="order-date">{formatDate(order.createdAt)}</p>
        </div>
        <OrderStatus status={order.status} />
      </div>

      <div className="order-card-summary">
        <p>{orderProductSummary(order)}</p>
        <strong>{formatPrice(order.total)}</strong>
      </div>

      <div className="order-card-actions">
        <button type="button" className="text-button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
          {expanded ? 'Hide details' : 'View details'}
          {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </button>
        {order.status === 'Pending' && (
          <button type="button" className="text-button text-button-danger" onClick={() => onCancel(order)} disabled={cancelBusy}>
            Cancel Order
          </button>
        )}
      </div>

      {expanded && (
        <div className="order-details">
          {order.notes && (
            <p className="order-note">
              <span>Your note:</span> {order.notes}
            </p>
          )}
          <ul className="order-item-list">
            {order.items.map((item, index) => (
              <li key={`${item.productId}-${index}`}>
                <div className="order-item-top">
                  <strong>
                    {item.quantity} × {item.productName}
                  </strong>
                  <span>{formatPrice(item.lineTotal)}</span>
                </div>
                <p>
                  {item.size}
                  {item.toppings.length > 0 ? ` · ${toppingNames(item.toppings).join(', ')}` : ''}
                  {item.extraChocolate ? ' · Extra chocolate' : ''}
                </p>
                {item.notes && <p className="item-note">Note: {item.notes}</p>}
              </li>
            ))}
          </ul>
          <div className="order-details-total">
            <span>Total</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        </div>
      )}
    </article>
  );
}
