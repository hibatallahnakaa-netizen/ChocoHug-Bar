import { Link } from 'react-router-dom';

export default function EmptyState({ title, description, actionLabel, actionTo, image = '/images/empty-hug.svg' }) {
  return (
    <div className="empty-state">
      <img src={image} alt="" className="empty-illustration" />
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-hug">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
