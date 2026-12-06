import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { buttonClasses } from './buttonStyles'
import Spinner from './Spinner'

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', block, loading = false, disabled, className, children, to, type = 'button', ...props },
  ref,
) {
  const classes = buttonClasses({ variant, size, block, className })
  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }
  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  )
})

export default Button
