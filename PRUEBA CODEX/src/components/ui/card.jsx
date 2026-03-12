export function Card({ children, className = "", ...props }) {
  return (
    <section className={`card ${className}`.trim()} {...props}>
      {children}
    </section>
  );
}

export function CardHeader({ children, className = "", ...props }) {
  return (
    <header className={`card-header ${className}`.trim()} {...props}>
      {children}
    </header>
  );
}

export function CardTitle({ children, className = "", ...props }) {
  return (
    <h2 className={`card-title ${className}`.trim()} {...props}>
      {children}
    </h2>
  );
}

export function CardContent({ children, className = "", ...props }) {
  return (
    <div className={`card-content ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
