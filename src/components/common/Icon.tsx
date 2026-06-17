import React from 'react'
import * as LucideIcons from 'lucide-react'
import { cn } from '@/lib/utils'

interface IconProps {
  name: string
  size?: number
  className?: string
  color?: string
  strokeWidth?: number
}

const Icon: React.FC<IconProps> = ({ name, size = 20, className, color, strokeWidth }) => {
  const iconName = name.charAt(0).toUpperCase() + name.slice(1)
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<any>>)[iconName]

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in lucide-react`)
    return null
  }

  return (
    <IconComponent
      size={size}
      className={cn(className)}
      color={color}
      strokeWidth={strokeWidth}
    />
  )
}

export default Icon
