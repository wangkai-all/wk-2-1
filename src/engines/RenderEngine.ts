import type { AnyElement, Artboard, Rect } from '@/types'
import { elementToSVG, elementToCanvas } from '@/elements'
import { doRectsIntersect, getElementBounds, rotatePoint } from '@/utils'

interface RenderOptions {
  scale?: number
  embedImages?: boolean
  transparent?: boolean
}

const renderEngine = {
  async renderElementToSVG(element: AnyElement): Promise<string> {
    const svgContent = await elementToSVG(element)
    if (svgContent) {
      return svgContent
    }

    const bounds = getElementBounds(element)
    const transform = this.getElementTransform(element)

    return `
      <g transform="${transform}">
        <rect
          x="${bounds.x}"
          y="${bounds.y}"
          width="${bounds.width}"
          height="${bounds.height}"
          fill="#cccccc"
          opacity="${element.opacity}"
        />
      </g>
    `.trim()
  },

  async renderArtboardToSVG(artboard: Artboard, options: RenderOptions = {}): Promise<string> {
    const { scale = 1, embedImages = true, transparent = false } = options
    const width = artboard.width * scale
    const height = artboard.height * scale

    let background = ''
    if (!transparent) {
      if (artboard.backgroundElement) {
        background = await this.renderElementToSVG(artboard.backgroundElement)
      } else {
        background = `<rect x="0" y="0" width="${width}" height="${height}" fill="${artboard.backgroundColor}" />`
      }
    }

    const sortedElements = [...artboard.elements].sort((a, b) => a.zIndex - b.zIndex)
    const elementPromises = sortedElements
      .filter(e => e.visible)
      .map(e => this.renderElementToSVG(e))
    const elementsSVG = (await Promise.all(elementPromises)).join('\n')

    return `
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="${width}"
        height="${height}"
        viewBox="0 0 ${artboard.width} ${artboard.height}"
        data-embed-images="${embedImages}"
      >
        ${background}
        ${elementsSVG}
      </svg>
    `.trim()
  },

  renderElementToCanvas(element: AnyElement, ctx: CanvasRenderingContext2D): void {
    ctx.save()

    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2

    ctx.translate(centerX, centerY)
    ctx.rotate((element.rotation * Math.PI) / 180)
    ctx.scale(element.flippedX ? -1 : 1, element.flippedY ? -1 : 1)
    ctx.globalAlpha = element.opacity
    ctx.translate(-centerX, -centerY)

    if (element.blendMode) {
      ctx.globalCompositeOperation = element.blendMode as GlobalCompositeOperation
    }

    elementToCanvas(ctx, element)

    ctx.restore()
  },

  getElementAtPoint(
    x: number,
    y: number,
    elements: AnyElement[],
    zoom: number = 1
  ): AnyElement | null {
    const actualX = x / zoom
    const actualY = y / zoom

    const sortedElements = [...elements]
      .filter(e => e.visible && !e.locked)
      .sort((a, b) => b.zIndex - a.zIndex)

    for (const element of sortedElements) {
      if (this.isPointInElement(actualX, actualY, element)) {
        return element
      }
    }

    return null
  },

  getElementsInRect(rect: Rect, elements: AnyElement[]): AnyElement[] {
    const result: AnyElement[] = []

    for (const element of elements) {
      if (!element.visible) continue

      const elementBounds = getElementBounds(element)

      if (element.rotation !== 0) {
        const corners = this.getRotatedCorners(element)
        let hasPointInRect = false
        let allCornersInRect = true

        for (const corner of corners) {
          const inRect =
            corner.x >= rect.x &&
            corner.x <= rect.x + rect.width &&
            corner.y >= rect.y &&
            corner.y <= rect.y + rect.height

          if (inRect) {
            hasPointInRect = true
          } else {
            allCornersInRect = false
          }
        }

        const rectCorners = [
          { x: rect.x, y: rect.y },
          { x: rect.x + rect.width, y: rect.y },
          { x: rect.x, y: rect.y + rect.height },
          { x: rect.x + rect.width, y: rect.y + rect.height },
        ]

        let rectPointInElement = false
        for (const corner of rectCorners) {
          if (this.isPointInElement(corner.x, corner.y, element)) {
            rectPointInElement = true
            break
          }
        }

        if (hasPointInRect || allCornersInRect || rectPointInElement) {
          result.push(element)
        }
      } else {
        if (doRectsIntersect(rect, elementBounds)) {
          result.push(element)
        }
      }
    }

    return result.sort((a, b) => a.zIndex - b.zIndex)
  },

  isPointInElement(x: number, y: number, element: AnyElement): boolean {
    if (element.rotation === 0) {
      return (
        x >= element.x &&
        x <= element.x + element.width &&
        y >= element.y &&
        y <= element.y + element.height
      )
    }

    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2
    const rotatedPoint = rotatePoint({ x, y }, { x: centerX, y: centerY }, -element.rotation)

    return (
      rotatedPoint.x >= element.x &&
      rotatedPoint.x <= element.x + element.width &&
      rotatedPoint.y >= element.y &&
      rotatedPoint.y <= element.y + element.height
    )
  },

  getRotatedCorners(element: AnyElement): { x: number; y: number }[] {
    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2

    const corners = [
      { x: element.x, y: element.y },
      { x: element.x + element.width, y: element.y },
      { x: element.x + element.width, y: element.y + element.height },
      { x: element.x, y: element.y + element.height },
    ]

    return corners.map(corner =>
      rotatePoint(corner, { x: centerX, y: centerY }, element.rotation)
    )
  },

  getElementTransform(element: AnyElement): string {
    const centerX = element.x + element.width / 2
    const centerY = element.y + element.height / 2

    const transforms: string[] = []

    if (element.rotation !== 0) {
      transforms.push(`rotate(${element.rotation} ${centerX} ${centerY})`)
    }

    if (element.flippedX || element.flippedY) {
      transforms.push(
        `translate(${centerX} ${centerY}) scale(${element.flippedX ? -1 : 1} ${element.flippedY ? -1 : 1}) translate(${-centerX} ${-centerY})`
      )
    }

    return transforms.join(' ')
  },
}

export { renderEngine }
export type { RenderOptions }
