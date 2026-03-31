import { CONNECTOR } from '../../config/puzzle.config'

/**
 * Генерирует SVG path для фигурной детали пазла
 * @param width - ширина детали
 * @param height - высота детали
 * @param edges - какие края должны иметь выступы/впадины
 * @returns SVG path string
 */
export function generatePieceShape(
    width: number,
    height: number,
    edges: {
        top: 'tab' | 'hole' | 'blank'
        right: 'tab' | 'hole' | 'blank'
        bottom: 'tab' | 'hole' | 'blank'
        left: 'tab' | 'hole' | 'blank'
    }
): string {
    // Размер замочка (в пикселях)
    const connectorSize = width * CONNECTOR.size
    const connectorDepth = connectorSize * CONNECTOR.depth

    // Начинаем с левого верхнего угла
    let path = `M 0 0`

    // Верхняя сторона (слева направо)
    path += generateTopEdge(width, height, edges.top, connectorSize, connectorDepth)

    // Правая сторона (сверху вниз)
    path += generateRightEdge(width, height, edges.right, connectorSize, connectorDepth)

    // Нижняя сторона (справа налево)
    path += generateBottomEdge(width, height, edges.bottom, connectorSize, connectorDepth)

    // Левая сторона (снизу вверх)
    path += generateLeftEdge(width, height, edges.left, connectorSize, connectorDepth)

    // Закрываем контур
    path += ' Z'

    return path
}

/**
 * Генерирует верхний край с выступом или впадиной
 */
function generateTopEdge(
    width: number,
    height: number,
    type: 'tab' | 'hole' | 'blank',
    connectorSize: number,
    connectorDepth: number
): string {
    const midPoint = width / 2

    if (type === 'blank') {
        return ` L ${width} 0`
    }

    if (type === 'tab') {
        // Выступ вверх
        return `
      L ${midPoint - connectorSize / 2} 0
      C ${midPoint - connectorSize / 4} ${-connectorDepth},
        ${midPoint + connectorSize / 4} ${-connectorDepth},
        ${midPoint + connectorSize / 2} 0
      L ${width} 0
    `
    }

    // Впадина (hole)
    return `
    L ${midPoint - connectorSize / 2} 0
    C ${midPoint - connectorSize / 4} ${connectorDepth},
      ${midPoint + connectorSize / 4} ${connectorDepth},
      ${midPoint + connectorSize / 2} 0
    L ${width} 0
  `
}

/**
 * Генерирует правый край
 */
function generateRightEdge(
    width: number,
    height: number,
    type: 'tab' | 'hole' | 'blank',
    connectorSize: number,
    connectorDepth: number
): string {
    const midPoint = height / 2

    if (type === 'blank') {
        return ` L ${width} ${height}`
    }

    if (type === 'tab') {
        // Выступ вправо
        return `
      L ${width} ${midPoint - connectorSize / 2}
      C ${width + connectorDepth} ${midPoint - connectorSize / 4},
        ${width + connectorDepth} ${midPoint + connectorSize / 4},
        ${width} ${midPoint + connectorSize / 2}
      L ${width} ${height}
    `
    }

    // Впадина
    return `
    L ${width} ${midPoint - connectorSize / 2}
    C ${width - connectorDepth} ${midPoint - connectorSize / 4},
      ${width - connectorDepth} ${midPoint + connectorSize / 4},
      ${width} ${midPoint + connectorSize / 2}
    L ${width} ${height}
  `
}

/**
 * Генерирует нижний край
 */
function generateBottomEdge(
    width: number,
    height: number,
    type: 'tab' | 'hole' | 'blank',
    connectorSize: number,
    connectorDepth: number
): string {
    const midPoint = width / 2

    if (type === 'blank') {
        return ` L 0 ${height}`
    }

    if (type === 'tab') {
        // Выступ вниз
        return `
      L ${midPoint + connectorSize / 2} ${height}
      C ${midPoint + connectorSize / 4} ${height + connectorDepth},
        ${midPoint - connectorSize / 4} ${height + connectorDepth},
        ${midPoint - connectorSize / 2} ${height}
      L 0 ${height}
    `
    }

    // Впадина
    return `
    L ${midPoint + connectorSize / 2} ${height}
    C ${midPoint + connectorSize / 4} ${height - connectorDepth},
      ${midPoint - connectorSize / 4} ${height - connectorDepth},
      ${midPoint - connectorSize / 2} ${height}
    L 0 ${height}
  `
}

/**
 * Генерирует левый край
 */
function generateLeftEdge(
    width: number,
    height: number,
    type: 'tab' | 'hole' | 'blank',
    connectorSize: number,
    connectorDepth: number
): string {
    const midPoint = height / 2

    if (type === 'blank') {
        return ` L 0 0`
    }

    if (type === 'tab') {
        // Выступ влево
        return `
      L 0 ${midPoint + connectorSize / 2}
      C ${-connectorDepth} ${midPoint + connectorSize / 4},
        ${-connectorDepth} ${midPoint - connectorSize / 4},
        0 ${midPoint - connectorSize / 2}
      L 0 0
    `
    }

    // Впадина
    return `
    L 0 ${midPoint + connectorSize / 2}
    C ${connectorDepth} ${midPoint + connectorSize / 4},
      ${connectorDepth} ${midPoint - connectorSize / 4},
      0 ${midPoint - connectorSize / 2}
    L 0 0
  `
}

/**
 * Определяет тип края для детали на основе ее позиции в сетке
 * @param x - координата X в сетке
 * @param y - координата Y в сетке
 * @param totalRows - всего рядов
 * @param totalCols - всего колонок
 */
export function getEdgeType(
    x: number,
    y: number,
    totalCols: number,
    totalRows: number,
    neighborHasTab: boolean = false
): 'tab' | 'hole' | 'blank' {
    // Граничные края всегда ровные
    if (y === 0) return 'blank'  // верхний край
    if (y === totalRows - 1) return 'blank'  // нижний край
    if (x === 0) return 'blank'  // левый край
    if (x === totalCols - 1) return 'blank'  // правый край

    // Для внутренних соединений чередуем выступы и впадины
    // Если сосед имеет выступ, у этой детали будет впадина и наоборот
    return neighborHasTab ? 'hole' : 'tab'
}