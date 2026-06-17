import type { BaseElement, ResizeHandle, Alignment, Point } from '@/types'
import { deepClone, getElementCenter, getBoundingRect, rotatePoint, clamp } from '@/utils'
import { getMinSize, getMaxSize, isResizeSupported } from '@/elements'

interface ResizeOptions {
  preserveAspectRatio?: boolean
  transformFromCenter?: boolean
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
}

const transformEngine = {
  move(element: BaseElement, dx: number, dy: number): BaseElement {
    const cloned = deepClone(element)
    cloned.x += dx
    cloned.y += dy
    cloned.updatedAt = Date.now()
    return cloned
  },

  resize(
    element: BaseElement,
    handle: ResizeHandle,
    dx: number,
    dy: number,
    options: ResizeOptions = {}
  ): BaseElement {
    if (!isResizeSupported(element.type)) {
      return deepClone(element)
    }

    const {
      preserveAspectRatio = false,
      transformFromCenter = false,
      minWidth,
      minHeight,
      maxWidth,
      maxHeight,
    } = options

    const cloned = deepClone(element)
    const aspectRatio = element.width / element.height

    const minSize = getMinSize(element.type)
    const maxSize = getMaxSize(element.type)

    const finalMinWidth = minWidth ?? minSize?.width ?? 1
    const finalMinHeight = minHeight ?? minSize?.height ?? 1
    const finalMaxWidth = maxWidth ?? maxSize?.width ?? Infinity
    const finalMaxHeight = maxHeight ?? maxSize?.height ?? Infinity

    let newWidth = cloned.width
    let newHeight = cloned.height
    let newX = cloned.x
    let newY = cloned.y

    const scaleX = transformFromCenter ? 2 : 1
    const scaleY = transformFromCenter ? 2 : 1

    switch (handle) {
      case 'e':
        newWidth += dx * scaleX
        if (preserveAspectRatio) {
          newHeight = newWidth / aspectRatio
        }
        if (transformFromCenter) {
          newX -= dx
        }
        break
      case 'w':
        newWidth -= dx * scaleX
        newX += dx * scaleX
        if (preserveAspectRatio) {
          const heightDiff = newWidth / aspectRatio - cloned.height
          newHeight = newWidth / aspectRatio
          newY -= heightDiff / 2
        }
        break
      case 's':
        newHeight += dy * scaleY
        if (preserveAspectRatio) {
          newWidth = newHeight * aspectRatio
        }
        if (transformFromCenter) {
          newY -= dy
        }
        break
      case 'n':
        newHeight -= dy * scaleY
        newY += dy * scaleY
        if (preserveAspectRatio) {
          const widthDiff = newHeight * aspectRatio - cloned.width
          newWidth = newHeight * aspectRatio
          newX -= widthDiff / 2
        }
        break
      case 'se':
        newWidth += dx * scaleX
        newHeight += dy * scaleY
        if (preserveAspectRatio) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newHeight = newWidth / aspectRatio
          } else {
            newWidth = newHeight * aspectRatio
          }
        }
        if (transformFromCenter) {
          newX -= dx
          newY -= dy
        }
        break
      case 'sw':
        newWidth -= dx * scaleX
        newX += dx * scaleX
        newHeight += dy * scaleY
        if (preserveAspectRatio) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newHeight = newWidth / aspectRatio
          } else {
            newWidth = newHeight * aspectRatio
          }
        }
        if (transformFromCenter) {
          newY -= dy
        }
        break
      case 'ne':
        newWidth += dx * scaleX
        newHeight -= dy * scaleY
        newY += dy * scaleY
        if (preserveAspectRatio) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newHeight = newWidth / aspectRatio
            const heightDiff = newHeight - cloned.height
            newY -= heightDiff
          } else {
            newWidth = newHeight * aspectRatio
          }
        }
        if (transformFromCenter) {
          newX -= dx
        }
        break
      case 'nw':
        newWidth -= dx * scaleX
        newX += dx * scaleX
        newHeight -= dy * scaleY
        newY += dy * scaleY
        if (preserveAspectRatio) {
          if (Math.abs(dx) > Math.abs(dy)) {
            newHeight = newWidth / aspectRatio
            const heightDiff = newHeight - cloned.height
            newY -= heightDiff
          } else {
            newWidth = newHeight * aspectRatio
            const widthDiff = newWidth - cloned.width
            newX -= widthDiff
          }
        }
        break
    }

    newWidth = clamp(newWidth, finalMinWidth, finalMaxWidth)
    newHeight = clamp(newHeight, finalMinHeight, finalMaxHeight)

    if (preserveAspectRatio) {
      const currentRatio = newWidth / newHeight
      if (Math.abs(currentRatio - aspectRatio) > 0.01) {
        if (newWidth / aspectRatio >= finalMinHeight && newWidth / aspectRatio <= finalMaxHeight) {
          newHeight = newWidth / aspectRatio
        } else {
          newWidth = newHeight * aspectRatio
        }
      }
    }

    cloned.x = newX
    cloned.y = newY
    cloned.width = newWidth
    cloned.height = newHeight
    cloned.updatedAt = Date.now()

    return cloned
  },

  rotate(element: BaseElement, angle: number, pivot?: Point): BaseElement {
    const cloned = deepClone(element)
    const center = pivot ?? getElementCenter(element)

    const topLeft = { x: element.x, y: element.y }
    const topRight = { x: element.x + element.width, y: element.y }
    const bottomLeft = { x: element.x, y: element.y + element.height }
    const bottomRight = { x: element.x + element.width, y: element.y + element.height }

    const rotatedTopLeft = rotatePoint(topLeft, center, angle)
    const rotatedTopRight = rotatePoint(topRight, center, angle)
    const rotatedBottomLeft = rotatePoint(bottomLeft, center, angle)
    const rotatedBottomRight = rotatePoint(bottomRight, center, angle)

    const minX = Math.min(rotatedTopLeft.x, rotatedTopRight.x, rotatedBottomLeft.x, rotatedBottomRight.x)
    const minY = Math.min(rotatedTopLeft.y, rotatedTopRight.y, rotatedBottomLeft.y, rotatedBottomRight.y)
    const maxX = Math.max(rotatedTopLeft.x, rotatedTopRight.x, rotatedBottomLeft.x, rotatedBottomRight.x)
    const maxY = Math.max(rotatedTopLeft.y, rotatedTopRight.y, rotatedBottomLeft.y, rotatedBottomRight.y)

    cloned.x = minX
    cloned.y = minY
    cloned.width = maxX - minX
    cloned.height = maxY - minY
    cloned.rotation = (cloned.rotation + angle) % 360
    cloned.updatedAt = Date.now()

    return cloned
  },

  flip(element: BaseElement, axis: 'x' | 'y'): BaseElement {
    const cloned = deepClone(element)
    if (axis === 'x') {
      cloned.flippedX = !cloned.flippedX
    } else {
      cloned.flippedY = !cloned.flippedY
    }
    cloned.updatedAt = Date.now()
    return cloned
  },

  align(elements: BaseElement[], alignment: Alignment): BaseElement[] {
    if (elements.length <= 1) {
      return elements.map(e => deepClone(e))
    }

    const boundingRect = getBoundingRect(elements)
    const clonedElements = elements.map(e => deepClone(e))

    for (const element of clonedElements) {
      switch (alignment) {
        case 'left':
          element.x = boundingRect.x
          break
        case 'center-h':
          element.x = boundingRect.x + (boundingRect.width - element.width) / 2
          break
        case 'right':
          element.x = boundingRect.x + boundingRect.width - element.width
          break
        case 'top':
          element.y = boundingRect.y
          break
        case 'center-v':
          element.y = boundingRect.y + (boundingRect.height - element.height) / 2
          break
        case 'bottom':
          element.y = boundingRect.y + boundingRect.height - element.height
          break
      }
      element.updatedAt = Date.now()
    }

    return clonedElements
  },

  distribute(elements: BaseElement[], direction: 'horizontal' | 'vertical'): BaseElement[] {
    if (elements.length <= 2) {
      return elements.map(e => deepClone(e))
    }

    const clonedElements = elements.map(e => deepClone(e))
    const sorted = [...clonedElements].sort((a, b) => {
      if (direction === 'horizontal') {
        return a.x - b.x
      }
      return a.y - b.y
    })

    const first = sorted[0]
    const last = sorted[sorted.length - 1]

    if (direction === 'horizontal') {
      const totalWidth = last.x + last.width - first.x
      const elementsWidth = sorted.reduce((sum, e) => sum + e.width, 0)
      const totalSpace = totalWidth - elementsWidth
      const spaceBetween = totalSpace / (sorted.length - 1)

      let currentX = first.x
      for (const element of sorted) {
        element.x = currentX
        currentX += element.width + spaceBetween
        element.updatedAt = Date.now()
      }
    } else {
      const totalHeight = last.y + last.height - first.y
      const elementsHeight = sorted.reduce((sum, e) => sum + e.height, 0)
      const totalSpace = totalHeight - elementsHeight
      const spaceBetween = totalSpace / (sorted.length - 1)

      let currentY = first.y
      for (const element of sorted) {
        element.y = currentY
        currentY += element.height + spaceBetween
        element.updatedAt = Date.now()
      }
    }

    return clonedElements
  },

  alignElements(
    elements: BaseElement[],
    alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'
  ): BaseElement[] {
    const alignmentMap: Record<string, Alignment> = {
      left: 'left',
      center: 'center-h',
      right: 'right',
      top: 'top',
      middle: 'center-v',
      bottom: 'bottom',
    }
    return transformEngine.align(elements, alignmentMap[alignment])
  },

  distributeElementsHorizontal(elements: BaseElement[]): BaseElement[] {
    return transformEngine.distribute(elements, 'horizontal')
  },

  distributeElementsVertical(elements: BaseElement[]): BaseElement[] {
    return transformEngine.distribute(elements, 'vertical')
  },
}

export { transformEngine }
export type { ResizeOptions }
