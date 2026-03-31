/**
 * Тип соединения между пазлами
 * 'tab' - выступ (мужской тип)
 * 'hole' - впадина (женский тип)
 * 'blank' - ровный край (для границ)
 */
export type ConnectorType = 'tab' | 'hole' | 'blank'

/**
 * Позиция детали в сетке (x, y - координаты от 0)
 */
export interface GridPosition {
    x: number
    y: number
}

/**
 * Основной интерфейс детали пазла
 */
export interface PuzzlePiece {
    /** Уникальный ID (формат "x-y") */
    id: string

    /** Где должна стоять деталь в собранном пазле */
    correctPosition: GridPosition

    /** Текущая позиция на экране */
    currentX: number
    currentY: number

    /** Размеры детали */
    width: number
    height: number

    /** Правильно ли установлена */
    isPlaced: boolean
}

export interface PuzzlePiece {
    // ... существующие поля
    clipPath?: string  // SVG path для фигурной формы
    edgeTypes?: {      // Типы краев для генерации формы
        top: 'tab' | 'hole' | 'blank'
        right: 'tab' | 'hole' | 'blank'
        bottom: 'tab' | 'hole' | 'blank'
        left: 'tab' | 'hole' | 'blank'
    }
}