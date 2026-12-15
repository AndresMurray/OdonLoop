import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  required = false,
  className = '',
  maxLength,
  ...rest
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={name} className="block text-sm font-semibold text-ink-2 mb-1">
          {label}
          {required && <span className="text-danger-ink ml-1">*</span>}
        </label>
      )}
      <div className={isPassword ? 'relative' : undefined}>
        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          className={`
            w-full px-4 py-2 border rounded-lg bg-surface border-line-strong text-ink placeholder-ink-4 focus:ring-2 focus:ring-accent focus:border-accent transition duration-200
            ${error ? 'border-danger-line' : 'border-line-strong'}
            
            ${isPassword ? 'pr-10' : ''}
            
            ${className}
          
          `}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3 hover:text-ink-3 focus:outline-none"
            tabIndex={-1}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger-ink">{error}</p>
      )}
    </div>
  );
};

export default Input;
