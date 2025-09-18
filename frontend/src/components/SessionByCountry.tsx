import './SessionByCountry.css';

interface SessionByCountryProps {
  data: Array<{ country: string; value: number; color: string }>;
}

export function SessionByCountry({ data }: SessionByCountryProps) {
  return (
    <div className="country-card">
      <div className="country-card__header">
        <div>
          <h3>Sessions by Country</h3>
          <span>Live distribution</span>
        </div>
        <button type="button">Download</button>
      </div>
      <div className="country-card__list">
        {data.map((item) => (
          <div key={item.country} className="country-card__item">
            <div className="country-card__item-header">
              <span>{item.country}</span>
              <span>{item.value}%</span>
            </div>
            <div className="country-card__bar">
              <div className="country-card__bar-fill" style={{ width: `${item.value}%`, background: item.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SessionByCountry;
