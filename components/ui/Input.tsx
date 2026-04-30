"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement>, FieldProps {}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, required, id, className, ...rest },
  ref
) {
  const inputId = id ?? `input-${rest.name ?? Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
          {required && <span className="text-violet ml-0.5" aria-hidden>*</span>}
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn("input-field", error && "border-red-500/50 focus:ring-red-500/30", className)}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-400">{error}</p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-zinc-400">{hint}</p>
      ) : null}
    </div>
  );
});

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, required, id, className, ...rest },
  ref
) {
  const inputId = id ?? `textarea-${rest.name ?? Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
          {required && <span className="text-violet ml-0.5" aria-hidden>*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        ref={ref}
        aria-invalid={!!error}
        className={cn("input-field min-h-[120px] resize-y", error && "border-red-500/50", className)}
        {...rest}
      />
      {error ? (
        <p className="mt-1.5 text-sm text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-zinc-400">{hint}</p>
      ) : null}
    </div>
  );
});

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldProps {
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, required, id, options, className, ...rest },
  ref
) {
  const inputId = id ?? `select-${rest.name ?? Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
          {required && <span className="text-violet ml-0.5" aria-hidden>*</span>}
        </label>
      )}
      <select
        id={inputId}
        ref={ref}
        className={cn("input-field appearance-none cursor-pointer", error && "border-red-500/50", className)}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-ink">
            {o.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="mt-1.5 text-sm text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-zinc-400">{hint}</p>
      ) : null}
    </div>
  );
});

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  error?: string;
}

export function Checkbox({ label, error, id, className, ...rest }: CheckboxProps) {
  const inputId = id ?? `cb-${rest.name ?? Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className="w-full">
      <label htmlFor={inputId} className="flex items-start gap-3 cursor-pointer group">
        <input
          id={inputId}
          type="checkbox"
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0 rounded border-white/20 bg-white/5 text-violet",
            "focus:ring-2 focus:ring-violet/40 focus:ring-offset-0 cursor-pointer",
            className
          )}
          {...rest}
        />
        <span className="text-sm text-zinc-300 group-hover:text-zinc-100 transition-colors">
          {label}
        </span>
      </label>
      {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
    </div>
  );
}
