/** An R cut where the F inside it ends. Left piece: the F. Right piece: the rest of the R. */
export function LogoMark({ duo = false, className = "" }: { duo?: boolean; className?: string }) {
  return (
    <svg viewBox="4 4 24.4 24" aria-hidden="true" className={`block shrink-0 ${className}`}>
      <path className={duo ? "fill-acid" : "fill-current"} d="M4 4H16V9H10V14H16V19H10V28H4Z" />
      <path
        className="logo-rest fill-current"
        d="M18 4H20.2C25.1 4 28 7 28 11.5C28 14.6 26.5 16.8 24 17.8L28.4 28H22L18 19V14H19.4C21 14 22 13.1 22 11.5C22 9.9 21 9 19.4 9H18Z"
      />
    </svg>
  );
}
