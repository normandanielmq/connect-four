import "./StatusBar.css";

type Props = { message: string; error: string | null };

export function StatusBar({ message, error }: Props) {
  return (
    <>
      <p aria-live="polite">{message}</p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
