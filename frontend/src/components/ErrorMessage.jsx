import { AlertCircle } from './Icons';

export default function ErrorMessage({ message, onRetry, retryLabel = 'Try again' }) {
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={26} aria-hidden="true" />
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-hug" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}
