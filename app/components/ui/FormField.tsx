import React from 'react';
import { AUTH_STYLES } from '@/app/lib/styles/auth';

interface FormFieldProps {
  id: string;
  name: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  autoComplete?: string;
}

export const FormField = ({
  id,
  name,
  type,
  value,
  onChange,
  label,
  placeholder,
  error,
  required = false,
  autoComplete,
}: FormFieldProps) => {
  return (
    <div>
      <label 
        htmlFor={id} 
        className={AUTH_STYLES.LABEL}
      >
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={error ? AUTH_STYLES.INPUT_ERROR : AUTH_STYLES.INPUT}
      />
      {error && (
        <p className={AUTH_STYLES.ERROR_TEXT}>{error}</p>
      )}
    </div>
  );
};

export default FormField; 