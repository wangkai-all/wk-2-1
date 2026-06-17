import type { BaseElement, Artboard, SnapResult, GuideLine, DistanceGuide } from '@/types'
import { SNAP_THRESHOLD } from '@/constants'
import { getElementCenter } from '@/utils'

interface ElementEdge {
  left: number
  right: number
  top: number
  bottom: number
  centerX: number
  centerY: number
  element: BaseElement
}

class SnapEngine {
  private enabled: boolean = true
  private threshold: number = SNAP_THRESHOLD

  enable(): void {
    this.enabled = true
  }

  disable(): void {
    this.enabled = false
  }

  setThreshold(px: number): void {
    this.threshold = Math.max(1, px)
  }

  checkSnap(
    movingElement: BaseElement,
    allElements: BaseElement[],
    artboard?: Artboard
  ): SnapResult {
    const result: SnapResult = {
      snapped: false,
      distanceGuides: [],
    }

    if (!this.enabled) {
      return result
    }

    const movingEdge: ElementEdge = {
      left: movingElement.x,
      right: movingElement.x + movingElement.width,
      top: movingElement.y,
      bottom: movingElement.y + movingElement.height,
      centerX: movingElement.x + movingElement.width / 2,
      centerY: movingElement.y + movingElement.height / 2,
      element: movingElement,
    }

    const otherElements = allElements.filter(e => e.id !== movingElement.id && e.visible)

    const leftSnapValues: number[] = []
    const rightSnapValues: number[] = []
    const topSnapValues: number[] = []
    const bottomSnapValues: number[] = []
    const centerXSnapValues: number[] = []
    const centerYSnapValues: number[] = []

    if (artboard) {
      leftSnapValues.push(artboard.x)
      rightSnapValues.push(artboard.x + artboard.width)
      topSnapValues.push(artboard.y)
      bottomSnapValues.push(artboard.y + artboard.height)
      centerXSnapValues.push(artboard.x + artboard.width / 2)
      centerYSnapValues.push(artboard.y + artboard.height / 2)
    }

    const edgeMap = new Map<string, ElementEdge>()

    for (const element of otherElements) {
      const edge: ElementEdge = {
        left: element.x,
        right: element.x + element.width,
        top: element.y,
        bottom: element.y + element.height,
        centerX: element.x + element.width / 2,
        centerY: element.y + element.height / 2,
        element,
      }

      leftSnapValues.push(edge.left, edge.right)
      rightSnapValues.push(edge.left, edge.right)
      topSnapValues.push(edge.top, edge.bottom)
      bottomSnapValues.push(edge.top, edge.bottom)
      centerXSnapValues.push(edge.centerX)
      centerYSnapValues.push(edge.centerY)

      edgeMap.set(element.id, edge)
    }

    const snapLeft = this.findNearestSnapValue(movingEdge.left, leftSnapValues, this.threshold)
    const snapRight = this.findNearestSnapValue(movingEdge.right, rightSnapValues, this.threshold)
    const snapTop = this.findNearestSnapValue(movingEdge.top, topSnapValues, this.threshold)
    const snapBottom = this.findNearestSnapValue(movingEdge.bottom, bottomSnapValues, this.threshold)
    const snapCenterX = this.findNearestSnapValue(movingEdge.centerX, centerXSnapValues, this.threshold)
    const snapCenterY = this.findNearestSnapValue(movingEdge.centerY, centerYSnapValues, this.threshold)

    let snapX: number | undefined
    let snapY: number | undefined
    let horizontalGuide: GuideLine | undefined
    let verticalGuide: GuideLine | undefined
    let centerGuide: GuideLine | undefined

    if (snapLeft !== null) {
      snapX = movingEdge.left + (snapLeft - movingEdge.left)
      const targetElement = this.findElementByEdge(edgeMap, 'left', snapLeft) ?? this.findElementByEdge(edgeMap, 'right', snapLeft)
      horizontalGuide = {
        type: 'left',
        position: snapLeft,
        targetElementId: targetElement?.id,
      }
    } else if (snapRight !== null) {
      snapX = movingEdge.left + (snapRight - movingEdge.right)
      const targetElement = this.findElementByEdge(edgeMap, 'right', snapRight) ?? this.findElementByEdge(edgeMap, 'left', snapRight)
      horizontalGuide = {
        type: 'right',
        position: snapRight,
        targetElementId: targetElement?.id,
      }
    }

    if (snapTop !== null) {
      snapY = movingEdge.top + (snapTop - movingEdge.top)
      const targetElement = this.findElementByEdge(edgeMap, 'top', snapTop) ?? this.findElementByEdge(edgeMap, 'bottom', snapTop)
      verticalGuide = {
        type: 'top',
        position: snapTop,
        targetElementId: targetElement?.id,
      }
    } else if (snapBottom !== null) {
      snapY = movingEdge.top + (snapBottom - movingEdge.bottom)
      const targetElement = this.findElementByEdge(edgeMap, 'bottom', snapBottom) ?? this.findElementByEdge(edgeMap, 'top', snapBottom)
      verticalGuide = {
        type: 'bottom',
        position: snapBottom,
        targetElementId: targetElement?.id,
      }
    }

    if (snapCenterX !== null) {
      snapX = movingEdge.left + (snapCenterX - movingEdge.centerX)
      centerGuide = {
        type: 'center-h',
        position: snapCenterX,
        targetElementId: this.findElementByEdge(edgeMap, 'centerX', snapCenterX)?.id,
      }
    }

    if (snapCenterY !== null) {
      snapY = movingEdge.top + (snapCenterY - movingEdge.centerY)
      centerGuide = {
        type: 'center-v',
        position: snapCenterY,
        targetElementId: this.findElementByEdge(edgeMap, 'centerY', snapCenterY)?.id,
      }
    }

    const distanceGuides = this.calculateDistanceGuides(movingEdge, Array.from(edgeMap.values()))

    if (snapX !== undefined || snapY !== undefined) {
      result.snapped = true
      result.snapX = snapX
      result.snapY = snapY
      result.horizontalGuide = horizontalGuide
      result.verticalGuide = verticalGuide
      result.centerGuide = centerGuide
    }

    result.distanceGuides = distanceGuides

    return result
  }

  private findNearestSnapValue(
    value: number,
    snapValues: number[],
    threshold: number
  ): number | null {
    let nearestValue: number | null = null
    let minDistance = threshold

    for (const snapValue of snapValues) {
      const distance = Math.abs(value - snapValue)
      if (distance < minDistance) {
        minDistance = distance
        nearestValue = snapValue
      }
    }

    return nearestValue
  }

  private findElementByEdge(
    edgeMap: Map<string, ElementEdge>,
    edgeType: keyof ElementEdge,
    value: number
  ): BaseElement | undefined {
    for (const [, edge] of edgeMap) {
      if (Math.abs(edge[edgeType] as number - value) < 0.01) {
        return edge.element
      }
    }
    return undefined
  }

  private calculateDistanceGuides(
    movingEdge: ElementEdge,
    otherEdges: ElementEdge[]
  ): DistanceGuide[] {
    const guides: DistanceGuide[] = []
    const movingCenter = getElementCenter(movingEdge.element)

    for (const edge of otherEdges) {
      const otherCenter = getElementCenter(edge.element)

      const hDistance = Math.abs(movingCenter.x - otherCenter.x)
      if (hDistance < this.threshold * 3) {
        guides.push({
          from: { x: movingCenter.x, y: movingCenter.y },
          to: { x: otherCenter.x, y: otherCenter.y },
          distance: hDistance,
        })
      }

      const vDistance = Math.abs(movingCenter.y - otherCenter.y)
      if (vDistance < this.threshold * 3) {
        guides.push({
          from: { x: movingCenter.x, y: movingCenter.y },
          to: { x: otherCenter.x, y: otherCenter.y },
          distance: vDistance,
        })
      }

      const leftToRight = Math.abs(movingEdge.left - edge.right)
      if (leftToRight < this.threshold * 2) {
        guides.push({
          from: { x: movingEdge.left, y: movingEdge.top + movingEdge.element.height / 2 },
          to: { x: edge.right, y: edge.top + edge.element.height / 2 },
          distance: leftToRight,
        })
      }

      const rightToLeft = Math.abs(movingEdge.right - edge.left)
      if (rightToLeft < this.threshold * 2) {
        guides.push({
          from: { x: movingEdge.right, y: movingEdge.top + movingEdge.element.height / 2 },
          to: { x: edge.left, y: edge.top + edge.element.height / 2 },
          distance: rightToLeft,
        })
      }

      const topToBottom = Math.abs(movingEdge.top - edge.bottom)
      if (topToBottom < this.threshold * 2) {
        guides.push({
          from: { x: movingEdge.left + movingEdge.element.width / 2, y: movingEdge.top },
          to: { x: edge.left + edge.element.width / 2, y: edge.bottom },
          distance: topToBottom,
        })
      }

      const bottomToTop = Math.abs(movingEdge.bottom - edge.top)
      if (bottomToTop < this.threshold * 2) {
        guides.push({
          from: { x: movingEdge.left + movingEdge.element.width / 2, y: movingEdge.bottom },
          to: { x: edge.left + edge.element.width / 2, y: edge.top },
          distance: bottomToTop,
        })
      }
    }

    return guides
  }
}

const snapEngine = new SnapEngine()

export { snapEngine }
