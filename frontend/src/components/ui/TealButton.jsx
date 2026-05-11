import { motion } from 'framer-motion'

export default function TealButton({ children, onClick, type = 'button', disabled = false, variant = 'primary', className = '' }) {
  const base = 'font-grotesk font-semibold text-sm px-6 py-3 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed'
  const variants = {
    primary: 'clip-cta bg-primary text-on-primary hover:bg-primary-fixed',
    outline: 'border border-primary text-primary hover:bg-primary hover:text-on-primary',
    ghost: 'text-primary hover:text-primary-fixed',
    danger: 'bg-error-container text-on-error-container hover:opacity-90',
  }

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  )
}
