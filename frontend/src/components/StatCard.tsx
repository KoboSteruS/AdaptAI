import './StatCard.css';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  positive?: boolean;
}

export function StatCard({ title, value, change, positive = true }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-card__header">
        <span className="stat-card__title">{title}</span>
        <span className={`stat-card__change ${positive ? 'stat-card__change--positive' : 'stat-card__change--negative'}`}>
          {change}
        </span>
      </div>
      <div className="stat-card__value">{value}</div>
    </div>
  );
}

export default StatCard;
