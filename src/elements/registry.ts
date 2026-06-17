import type { ReactNode } from 'react'
import type { AnyElement, BaseElement, ElementType } from '@/types'
import { generateId, deepClone } from '@/utils'

export interface ElementRendererProps<T extends BaseElement = AnyElement> {
  element: T
  isSelected: boolean
  onMouseDown: (e: React.MouseEvent) => void
  onDoubleClick: (e: React.MouseEvent) => void
}

export interface PropertyPanelProps<T extends BaseElement = AnyElement> {
  element: T
  onChange: (element: T) => void
}

export interface ElementRegistrationConfig<T extends BaseElement = AnyElement> {
  type: ElementType
  name: string
  icon: ReactNode
  renderer: React.ComponentType<ElementRendererProps<T>>
  create: (x: number, y: number, width: number, height: number) => T
  propertyPanel?: React.ComponentType<PropertyPanelProps<T>>
  toSVG?: (element: T) => string | Promise<string>
  toCanvas?: (ctx: CanvasRenderingContext2D, element: T) => void
  validate?: (element: T) => boolean
  clone?: (element: T) => T
  getTextContent?: (element: T) => string
  getImages?: (element: T) => string[]
  defaultSize?: { width: number; height: number }
  supportsRotation?: boolean
  supportsResize?: boolean
  minSize?: { width: number; height: number }
  maxSize?: { width: number; height: number }
}

const elementRegistry = new Map<string, ElementRegistrationConfig>()

export function registerElement<T extends BaseElement = AnyElement>(
  config: ElementRegistrationConfig<T>
): void {
  elementRegistry.set(config.type, config as unknown as ElementRegistrationConfig)
}

export function getElementConfig(
  type: string
): ElementRegistrationConfig | undefined {
  return elementRegistry.get(type)
}

export function getAllElementConfigs(): ElementRegistrationConfig[] {
  return Array.from(elementRegistry.values())
}

export function createElement(
  type: string,
  x: number,
  y: number,
  width: number,
  height: number
): AnyElement | null {
  const config = getElementConfig(type)
  if (!config) {
    return null
  }
  const element = config.create(x, y, width, height)
  return element as AnyElement
}

export function cloneElement(element: AnyElement): AnyElement {
  const config = getElementConfig(element.type)
  let cloned: AnyElement

  if (config?.clone) {
    cloned = config.clone(element) as AnyElement
  } else {
    cloned = deepClone(element)
  }

  cloned.id = generateId()
  cloned.createdAt = Date.now()
  cloned.updatedAt = Date.now()
  cloned.x = element.x + 20
  cloned.y = element.y + 20

  return cloned
}

export function getDefaultElementSize(
  type: string
): { width: number; height: number } | undefined {
  const config = getElementConfig(type)
  return config?.defaultSize
}

export function isRotationSupported(type: string): boolean {
  const config = getElementConfig(type)
  return config?.supportsRotation !== false
}

export function isResizeSupported(type: string): boolean {
  const config = getElementConfig(type)
  return config?.supportsResize !== false
}

export function getMinSize(
  type: string
): { width: number; height: number } | undefined {
  const config = getElementConfig(type)
  return config?.minSize
}

export function getMaxSize(
  type: string
): { width: number; height: number } | undefined {
  const config = getElementConfig(type)
  return config?.maxSize
}

export function validateElement(element: AnyElement): boolean {
  const config = getElementConfig(element.type)
  if (config?.validate) {
    return config.validate(element)
  }
  return true
}

export function getElementTextContent(element: AnyElement): string {
  const config = getElementConfig(element.type)
  if (config?.getTextContent) {
    return config.getTextContent(element)
  }
  return ''
}

export function getElementImages(element: AnyElement): string[] {
  const config = getElementConfig(element.type)
  if (config?.getImages) {
    return config.getImages(element)
  }
  return []
}

export async function elementToSVG(element: AnyElement): Promise<string | undefined> {
  const config = getElementConfig(element.type)
  if (config?.toSVG) {
    return await config.toSVG(element)
  }
  return undefined
}

export function elementToCanvas(
  ctx: CanvasRenderingContext2D,
  element: AnyElement
): void {
  const config = getElementConfig(element.type)
  if (config?.toCanvas) {
    config.toCanvas(ctx, element)
  }
}
