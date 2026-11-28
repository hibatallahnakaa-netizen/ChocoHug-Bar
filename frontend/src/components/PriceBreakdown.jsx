import { formatPrice } from '../utils/priceCalculator';

export default function PriceBreakdown({ lines, total, totalLabel = 'Total', note }) {
  return (
    <div className="price-breakdown">
      <dl>
        {lines.map((line) => (
          <div key={line.label} className="price-row">
            <dt>{line.label}</dt>
            <dd>{line.display || formatPrice(line.value)}</dd>
          </div>
        ))}
      </dl>
      <div className="price-total">
        <span>{totalLabel}</span>
        <strong>{formatPrice(total)}</strong>
      </div>
      {note && <p className="price-note">{note}</p>}
    </div>
  );
}
