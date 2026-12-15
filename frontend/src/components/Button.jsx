import { Loader2 } from 'lucide-react';

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
};

const variants = {
  primary: 'bg-accent text-white hover:bg-accent-hover border border-transparent',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-hover',
  outline: 'bg-surface text-ink border border-line-strong hover:bg-hover',
  ghost: 'bg-transparent text-ink-2 border border-transparent hover:bg-hover hover:text-ink',
  danger: 'bg-danger text-white hover:bg-danger-hover border border-transparent',
  success: 'bg-success text-white hover:bg-success-hover border border-transparent',
};

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  onClick,
  className = '',
  ...rest
}) => {
  const estado = isLoading ? 'cursor-wait opacity-80' : disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${estado} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Procesando…
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
