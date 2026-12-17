export default function ErrorMessage({ error, onRetry }) {
  if (!error) {
    return null;
  }

  const details =
    error.details && typeof error.details === "object"
      ? Object.values(error.details)
      : [];

  return (
    <div className="alert error" role="alert">
      <p>{error.message}</p>
      {details.length > 0 && (
        <ul>
          {details.map((detail, index) => (
            <li key={index}>{detail}</li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
