import "./StatusBar.css";

type Props = { message: string; error: string | null; loading?: boolean };

export function StatusBar({ message, error, loading = false }: Props) {
  return (
    <>
      <div className="status">
        <p aria-live="polite">{message}</p>
        {/* Positioned outside the text flow so it never shifts the label. */}
        {loading && (
          <span role="status" aria-label="Checking board" className="spinner" />
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
