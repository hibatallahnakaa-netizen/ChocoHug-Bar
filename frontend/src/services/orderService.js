import { request } from './api';

export function createOrder(payload) {
  return request('/orders', { method: 'POST', body: JSON.stringify(payload) });
}

export function getOrders(customerId) {
  return request(`/orders?customerId=${encodeURIComponent(customerId)}`);
}

export function getOrder(id, customerId) {
  return request(`/orders/${encodeURIComponent(id)}?customerId=${encodeURIComponent(customerId)}`);
}

export function cancelOrder(id, customerId) {
  return request(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ customerId })
  });
}
