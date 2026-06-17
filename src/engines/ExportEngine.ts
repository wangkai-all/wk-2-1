import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import type { Artboard, ExportOptions } from '@/types'
import { renderEngine } from './RenderEngine'
import { roundToPrecision } from '@/utils'

interface ImageExportOptions {
  scale?: number
  quality?: number
  transparent?: boolean
  embedImages?: boolean
  filename?: string
}

interface PDFExportOptions {
  scale?: number
  quality?: number
  pages?: number[]
  filename?: string
}

const exportEngine = {
  async exportPNG(
    artboard: Artboard,
    options: ImageExportOptions = {}
  ): Promise<string> {
    const { scale = 2, transparent = false, filename = 'export.png' } = options

    const container = this.createExportContainer(artboard)

    try {
      const canvas = await html2canvas(container, {
        scale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: transparent ? null : artboard.backgroundColor,
        width: artboard.width,
        height: artboard.height,
      })

      const dataUrl = canvas.toDataURL('image/png')

      this.download(dataUrl, filename)

      return dataUrl
    } finally {
      if (container.parentNode) {
        container.parentNode.removeChild(container)
      }
    }
  },

  async exportJPG(
    artboard: Artboard,
    options: ImageExportOptions = {}
  ): Promise<string> {
    const { scale = 2, quality = 0.92, filename = 'export.jpg' } = options

    const container = await this.createExportContainer(artboard)

    try {
      const canvas = await html2canvas(container, {
        scale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: artboard.backgroundColor,
        width: artboard.width,
        height: artboard.height,
      })

      const dataUrl = canvas.toDataURL('image/jpeg', quality)

      this.download(dataUrl, filename)

      return dataUrl
    } finally {
      if (container.parentNode) {
        container.parentNode.removeChild(container)
      }
    }
  },

  async exportSVG(
    artboard: Artboard,
    options: ImageExportOptions = {}
  ): Promise<string> {
    const { scale = 1, embedImages = true, transparent = false } = options
    const filename = (options as any).filename || 'export.svg'

    const svgContent = await renderEngine.renderArtboardToSVG(artboard, {
      scale,
      embedImages,
      transparent,
    })

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    this.download(url, filename)

    setTimeout(() => URL.revokeObjectURL(url), 1000)

    return svgContent
  },

  async exportPDF(
    artboards: Artboard[],
    options: PDFExportOptions = {}
  ): Promise<Blob> {
    const { scale = 2, quality = 0.92, pages, filename = 'export.pdf' } = options

    const exportArtboards = pages
      ? pages.map(i => artboards[i]).filter(Boolean)
      : artboards

    if (exportArtboards.length === 0) {
      throw new Error('No artboards to export')
    }

    const firstArtboard = exportArtboards[0]
    const unit = 'px'
    const doc = new jsPDF({
      orientation: firstArtboard.width > firstArtboard.height ? 'landscape' : 'portrait',
      unit,
      format: [firstArtboard.width, firstArtboard.height],
    })

    for (let i = 0; i < exportArtboards.length; i++) {
      const artboard = exportArtboards[i]

      if (i > 0) {
        doc.addPage([artboard.width, artboard.height])
      }

      const container = this.createExportContainer(artboard)

      try {
        const canvas = await html2canvas(container, {
          scale,
          useCORS: true,
          allowTaint: true,
          backgroundColor: artboard.backgroundColor,
          width: artboard.width,
          height: artboard.height,
        })

        const imgData = canvas.toDataURL('image/jpeg', quality)
        const pageWidth = doc.internal.pageSize.getWidth()
        const pageHeight = doc.internal.pageSize.getHeight()

        doc.addImage(
          imgData,
          'JPEG',
          0,
          0,
          pageWidth,
          pageHeight,
          `artboard-${i}`,
          'FAST'
        )
      } finally {
        if (container.parentNode) {
          container.parentNode.removeChild(container)
        }
      }
    }

    const blob = doc.output('blob')
    const url = URL.createObjectURL(blob)
    this.download(url, filename)
    setTimeout(() => URL.revokeObjectURL(url), 1000)

    return blob
  },

  download(url: string, filename: string): void {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  },

  async createExportContainer(artboard: Artboard): Promise<HTMLElement> {
    const container = document.createElement('div')
    container.style.position = 'absolute'
    container.style.left = '-9999px'
    container.style.top = '-9999px'
    container.style.width = `${artboard.width}px`
    container.style.height = `${artboard.height}px`
    container.style.backgroundColor = artboard.backgroundColor
    container.style.overflow = 'hidden'

    if (artboard.backgroundElement) {
      const bgElement = await this.renderElementForExport(artboard.backgroundElement)
      container.appendChild(bgElement)
    }

    const sortedElements = [...artboard.elements].sort((a, b) => a.zIndex - b.zIndex)

    for (const element of sortedElements) {
      if (!element.visible) continue
      const elementDiv = await this.renderElementForExport(element)
      container.appendChild(elementDiv)
    }

    document.body.appendChild(container)

    return container
  },

  async renderElementForExport(element: {
    x: number
    y: number
    width: number
    height: number
    rotation: number
    opacity: number
    flippedX: boolean
    flippedY: boolean
    blendMode?: string
    type: string
    id: string
  }): Promise<HTMLElement> {
    const div = document.createElement('div')
    div.dataset.elementId = element.id
    div.dataset.elementType = element.type
    div.style.position = 'absolute'
    div.style.left = `${element.x}px`
    div.style.top = `${element.y}px`
    div.style.width = `${element.width}px`
    div.style.height = `${element.height}px`
    div.style.opacity = String(element.opacity)
    div.style.transformOrigin = 'center center'

    const scaleX = element.flippedX ? -1 : 1
    const scaleY = element.flippedY ? -1 : 1
    const rotation = roundToPrecision(element.rotation, 2)

    if (rotation !== 0 || scaleX !== 1 || scaleY !== 1) {
      div.style.transform = `rotate(${rotation}deg) scaleX(${scaleX}) scaleY(${scaleY})`
    }

    if (element.blendMode) {
      div.style.mixBlendMode = element.blendMode
    }

    const svgContent = await renderEngine.renderElementToSVG(element as any)
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' })
    const svgUrl = URL.createObjectURL(svgBlob)

    const img = document.createElement('img')
    img.style.width = '100%'
    img.style.height = '100%'
    img.style.display = 'block'
    img.crossOrigin = 'anonymous'
    img.src = svgUrl

    div.appendChild(img)

    setTimeout(() => URL.revokeObjectURL(svgUrl), 5000)

    return div
  },
}

export { exportEngine }
export type { ImageExportOptions, PDFExportOptions }
