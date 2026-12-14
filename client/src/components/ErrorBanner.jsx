export default function ErrorBanner({ error, onDismiss }) {
  if (!error) return null;

  const message = typeof error === "string" ? error : error.message;
  const details = Array.isArray(error?.details) ? error.details : [];

  return (
    <div className="error-banner" role="alert">
      <div>
        <strong>Error:</strong> {message}
        {details.length > 0 && (
          <ul>
            {details.map((item, idx) => (
              <li key={`${item.field || "field"}-${idx}`}>
                {item.field ? `${item.field}: ` : ""}
                {item.message}
              </li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss && (
        <button type="button" className="secondary" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </div>
  );
}
