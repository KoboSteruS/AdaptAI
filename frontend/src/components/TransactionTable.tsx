import './TransactionTable.css';

export interface TransactionRow {
  id: string;
  platform: string;
  amount: string;
  volume: string;
  growth: string;
}

interface TransactionTableProps {
  rows: TransactionRow[];
}

export function TransactionTable({ rows }: TransactionTableProps) {
  return (
    <div className="transaction-table">
      <div className="transaction-table__header">
        <div>
          <h3>Transaction History</h3>
          <span>Latest monetisation stats</span>
        </div>
        <div className="transaction-table__actions">
          <button type="button">Export</button>
          <button type="button" className="transaction-table__secondary">Filter</button>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Platform</th>
            <th>Amount</th>
            <th>Volume</th>
            <th>Growth</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.platform}</td>
              <td>{row.amount}</td>
              <td>{row.volume}</td>
              <td>{row.growth}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
