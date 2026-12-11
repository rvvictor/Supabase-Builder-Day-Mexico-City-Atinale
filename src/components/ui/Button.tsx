type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost"; size?: "sm" | "md" };
export function Button({ variant = "primary", size = "md", className = "", ...rest }: Props) {
  return <button className={`btn ${variant === "ghost" ? "ghost" : ""} ${size === "sm" ? "sm" : ""} ${className}`} {...rest} />;
}
