import React, { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, iconPosition = 'left', type = 'text', ...props }, ref) => {
    const inputWrapperStyles = cn(
      'relative flex items-center w-full',
      icon && iconPosition === 'left' && 'pl-10',
      icon && iconPosition === 'right' && 'pr-10'
    )

    const inputStyles = cn(
      'w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white',
      error && 'border-red-500 focus:ring-red-500',
      className
    )

    const iconStyles = 'absolute top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400'

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && iconPosition === 'left' && (
            <span className={cn(iconStyles, 'left-3')}>{icon}</span>
          )}
          <input
            ref={ref}
            type={type}
            className={cn(inputStyles, inputWrapperStyles)}
            {...props}
          />
          {icon && iconPosition === 'right' && (
            <span className={cn(iconStyles, 'right-3')}>{icon}</span>
          )}
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-600">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
