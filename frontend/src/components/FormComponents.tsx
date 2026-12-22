import { forwardRef, InputHTMLAttributes, SelectHTMLAttributes, ButtonHTMLAttributes, TextareaHTMLAttributes, LabelHTMLAttributes, ReactNode } from 'react';
import { Loading, LoadingInline } from './Loading';

interface LabeledInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, LabeledInputProps>(
  ({ label, error, className = '', id, ...props }, ref) => (
    <div className="input-wrapper">
      {label && <label htmlFor={id} className="form-label">{label}</label>}
      <input
        ref={ref}
        id={id}
        className={`form-input ${error ? 'error' : ''} ${className}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${id}-error`} className="input-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
);
Input.displayName = 'Input';

interface LabeledSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, LabeledSelectProps>(
  ({ label, error, className = '', children, id, ...props }, ref) => (
    <div className="input-wrapper">
      {label && <label htmlFor={id} className="form-label">{label}</label>}
      <select
        ref={ref}
        id={id}
        className={`form-select ${error ? 'error' : ''} ${className}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </select>
      {error && (
        <span id={`${id}-error`} className="input-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
);
Select.displayName = 'Select';

interface LabeledTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, LabeledTextareaProps>(
  ({ label, error, className = '', id, ...props }, ref) => (
    <div className="input-wrapper">
      {label && <label htmlFor={id} className="form-label">{label}</label>}
      <textarea
        ref={ref}
        id={id}
        className={`form-textarea ${error ? 'error' : ''} ${className}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${id}-error`} className="input-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
);
Textarea.displayName = 'Textarea';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning';
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', loading, size = 'md', children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={`btn btn-${variant} btn-${size} ${className} ${loading ? 'loading' : ''}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="btn-spinner" aria-hidden="true"></span>}
      {children}
    </button>
  )
);
Button.displayName = 'Button';

export const Card = ({ children, className = '', title }: { children: ReactNode; className?: string; title?: string }) => (
  <div className={`card ${className}`}>
    {title && <h3 className="card-title">{title}</h3>}
    <div className="card-content">{children}</div>
  </div>
);

export const CardHeader = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`card-header ${className}`}>{children}</div>
);

export const CardBody = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`card-body ${className}`}>{children}</div>
);

export const Badge = ({ children, variant = 'default', className = '' }: { children: ReactNode; variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'; className?: string }) => (
  <span className={`badge badge-${variant} ${className}`}>{children}</span>
);

export const Table = ({ children, className = '', responsive = true }: { children: ReactNode; className?: string; responsive?: boolean }) => (
  <div className={`table-container ${responsive ? 'responsive' : ''} ${className}`}>
    <table className="table">{children}</table>
  </div>
);

export const THead = ({ children }: { children: ReactNode }) => <thead>{children}</thead>;
export const TBody = ({ children }: { children: ReactNode }) => <tbody>{children}</tbody>;
export const TR = ({ children, className = '' }: { children: ReactNode; className?: string }) => <tr className={className}>{children}</tr>;
export const TH = ({ children, className = '' }: { children: ReactNode; className?: string }) => <th className={className}>{children}</th>;
export const TD = ({ children, className = '' }: { children: ReactNode; className?: string }) => <td className={className}>{children}</td>;

// Re-export Loading components
export { Loading, LoadingInline };