import { request } from './api';

export function getMenu() {
  return request('/menu');
}

export function getProduct(id) {
  return request(`/menu/${encodeURIComponent(id)}`);
}

export function getToppings() {
  return request('/toppings');
}
