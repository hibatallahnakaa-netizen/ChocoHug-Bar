import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmationModal from '../components/ConfirmationModal';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import OrderCard from '../components/OrderCard';
import { useCustomer } from '../context/CustomerContext';
import { cancelOrder, getOrders } from '../services/orderService';

export default function MyOrders() {
  const { customerId } = useCustomer();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getOrders(customerId)
      .then((data) => {
        if (active) setOrders(data);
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
  }, [customerId, attempt]);

  const handleCancelConfirm = async () => {
    if (!orderToCancel || cancelling) return;
    setCancelling(true);
    setCancelError('');

    try {
      const updated = await cancelOrder(orderToCancel.id, customerId);
      setOrders((current) => current.map((order) => (order.id === updated.id ? updated : order)));
      setOrderToCancel(null);
    } catch (err) {
      setCancelError(err.message);
      setOrderToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="page orders-page">
      <div className="container-hug">
        <header className="page-header">
          <p className="section-label">Your little history</p>
          <h1>All your chocolate hugs.</h1>
          <p>Keep an eye on your orders here. Pending hugs can still be cancelled.</p>
        </header>

        {loading && <LoadingSpinner label="Gathering your orders..." />}
        {!loading && error && <ErrorMessage message={error} onRetry={() => setAttempt((value) => value + 1)} />}
        {cancelError && <ErrorMessage message={cancelError} />}

        {!loading && !error && orders.length === 0 && (
          <EmptyState
            title="No chocolate hugs yet? Let's fix that!"
            description="Your first warm cup is only a few clicks away."
            actionLabel="Explore the Menu"
            actionTo="/menu"
          />
        )}

        {!loading && !error && orders.length > 0 && (
          <>
            <div className="orders-list">
              {orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  cancelBusy={cancelling}
                  onCancel={setOrderToCancel}
                />
              ))}
            </div>
            <div className="orders-footer">
              <Link to="/menu" className="btn btn-outline-hug">
                Order another hug
              </Link>
            </div>
          </>
        )}
      </div>

      <ConfirmationModal
        open={Boolean(orderToCancel)}
        title="Cancel this order?"
        description={`Order ${orderToCancel?.orderNumber || ''} will be marked as cancelled. This cannot be undone.`}
        confirmLabel="Yes, cancel my order"
        cancelLabel="Keep my order"
        danger
        busy={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => setOrderToCancel(null)}
      />
    </div>
  );
}
