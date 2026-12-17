export default function StatCard({ label, value, hint }) {
  return (
    <article className="card stat-card">
      <span className="muted">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="muted">{hint}</span>}
    </article>
  );
}
