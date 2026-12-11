
import { ArrowRight } from 'lucide-react'

function Button({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  className = '',
}) {
  const styles = {
    primary:
      'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',

    secondary:
      'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',

    outline:
      'border border-blue-600 text-blue-600 hover:bg-blue-50',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all duration-200 ${styles[variant]} ${className}`}
    >
      {children}
      {variant === 'primary' && <ArrowRight size={17} />}
    </button>
  )
}

export default Button
