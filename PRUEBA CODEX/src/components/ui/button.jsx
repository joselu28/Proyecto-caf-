export function Button({
  children,
  className = "",
  variant = "default",
  type = "button",
  ...props
}) {
  const variantClass = variant === "outline" ? "btn btn-outline" : "btn btn-primary";

  return (
    <button type={type} className={`${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
