export default function OrderStatus({ status }) {
  return <span className={`status-badge status-${String(status).toLowerCase()}`}>{status}</span>;
}
