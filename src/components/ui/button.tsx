import * as React from "react"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "default", ...props }, ref) => {
    
    let variantStyles = ""
    switch (variant) {
      case 'default':
        variantStyles = "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
        break
      case 'outline':
        variantStyles = "border border-border bg-transparent hover:bg-accent hover:text-accent-foreground"
        break
      case 'ghost':
        variantStyles = "hover:bg-accent hover:text-accent-foreground"
        break
      case 'destructive':
        variantStyles = "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm"
        break
    }

    let sizeStyles = ""
    switch (size) {
      case 'default':
        sizeStyles = "h-10 px-4 py-2"
        break
      case 'sm':
        sizeStyles = "h-9 rounded-md px-3"
        break
      case 'lg':
        sizeStyles = "h-11 rounded-md px-8"
        break
      case 'icon':
        sizeStyles = "h-10 w-10"
        break
    }

    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${variantStyles} ${sizeStyles} ${className}`}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
