export default function FormField({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  required,
  minLength,
  min,
  max,
  inputMode,
  pattern,
  disabled,
  icon
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  min?: number;
  max?: number;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  pattern?: string;
  disabled?: boolean;
  icon: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-slate-800">
      {label}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">{icon}</div>
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          min={min}
          max={max}
          inputMode={inputMode}
          pattern={pattern}
          disabled={disabled}
          className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
        />
      </div>
    </label>
  );
}
