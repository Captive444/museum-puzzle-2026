/**
 * Конфигурация пазла для киоска
 */

// Размеры игрового поля (подбираем под большой экран)
export const BOARD_SIZE = {
    width: 1000,   // ширина в пикселях
    height: 750,   // высота в пикселях
}

// Количество деталей (4x4 = 16 деталей)
export const PIECES_PER_ROW = 4
export const PIECES_PER_COLUMN = 4

// Размер одной детали (вычисляется автоматически)
export const PIECE_WIDTH = BOARD_SIZE.width / PIECES_PER_ROW
export const PIECE_HEIGHT = BOARD_SIZE.height / PIECES_PER_COLUMN

// Настройки "замочков" (фигурных краев)
export const CONNECTOR = {
    // Размер замочка в процентах от ширины детали
    size: 0.12,      // 12% от ширины
    // Глубина выступа
    depth: 0.4,      // 40% от размера замочка
}

// Настройки для проверки соединения
export const SNAP_THRESHOLD = 25  // пикселей, на которых деталь "прилипает"