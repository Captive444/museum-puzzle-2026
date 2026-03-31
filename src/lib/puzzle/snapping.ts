import { type PuzzlePiece } from '../../types/puzzle.types'
import { SNAP_THRESHOLD } from '../../config/puzzle.config'

/**
 * Результат проверки прилипания
 */
interface SnapResult {
    shouldSnap: boolean      // Нужно ли прилипать
    targetX: number          // Целевая X координата
    targetY: number          // Целевая Y координата
    snappedPieceId?: string  // ID детали, к которой прилипаем (если есть)
}

/**
 * Находит правильную позицию для детали
 * @param piece - Деталь, которую перемещаем
 * @param allPieces - Все детали пазла
 * @returns Позицию, к которой нужно прилипнуть, или null
 */
export function findSnapPosition(
    piece: PuzzlePiece,
    allPieces: PuzzlePiece[]
): { x: number; y: number } | null {

    // 1. Сначала проверяем, не близко ли к своему правильному месту
    const correctX = piece.correctPosition.x * piece.width
    const correctY = piece.correctPosition.y * piece.height

    const distanceToCorrect = Math.sqrt(
        Math.pow(piece.currentX - correctX, 2) +
        Math.pow(piece.currentY - correctY, 2)
    )

    if (distanceToCorrect <= SNAP_THRESHOLD) {
        console.log(`Деталь ${piece.id} прилипает к своему месту`)
        return { x: correctX, y: correctY }
    }

    // 2. Проверяем соседние детали (те, которые уже на своих местах)
    for (const otherPiece of allPieces) {
        if (otherPiece.id === piece.id) continue

        // Проверяем только детали, которые уже правильно установлены
        const isOtherPlaced = isPieceInCorrectPosition(otherPiece)
        if (!isOtherPlaced) continue

        // Проверяем, не рядом ли с этой деталью
        const snapPosition = checkAdjacentPosition(piece, otherPiece)
        if (snapPosition) {
            console.log(`Деталь ${piece.id} прилипает к детали ${otherPiece.id}`)
            return snapPosition
        }
    }

    return null
}

/**
 * Проверяет, находится ли деталь на своем правильном месте
 */
function isPieceInCorrectPosition(piece: PuzzlePiece): boolean {
    const correctX = piece.correctPosition.x * piece.width
    const correctY = piece.correctPosition.y * piece.height
    const tolerance = 5

    return (
        Math.abs(piece.currentX - correctX) <= tolerance &&
        Math.abs(piece.currentY - correctY) <= tolerance
    )
}

/**
 * Проверяет, может ли деталь прилипнуть к соседней
 * @returns Позицию для прилипания или null
 */
function checkAdjacentPosition(
    movingPiece: PuzzlePiece,
    fixedPiece: PuzzlePiece
): { x: number; y: number } | null {

    const { correctPosition: movingPos } = movingPiece
    const { correctPosition: fixedPos, width, height } = fixedPiece

    // Вычисляем, где должна быть movingPiece, если она соседствует с fixedPiece
    // Соседство определяется по разнице в координатах сетки

    // Сосед слева (movingPiece справа от fixedPiece)
    if (movingPos.x === fixedPos.x + 1 && movingPos.y === fixedPos.y) {
        const targetX = fixedPiece.currentX + width
        const targetY = fixedPiece.currentY
        if (isWithinThreshold(movingPiece, targetX, targetY)) {
            return { x: targetX, y: targetY }
        }
    }

    // Сосед справа (movingPiece слева от fixedPiece)
    if (movingPos.x === fixedPos.x - 1 && movingPos.y === fixedPos.y) {
        const targetX = fixedPiece.currentX - width
        const targetY = fixedPiece.currentY
        if (isWithinThreshold(movingPiece, targetX, targetY)) {
            return { x: targetX, y: targetY }
        }
    }

    // Сосед сверху (movingPiece снизу от fixedPiece)
    if (movingPos.x === fixedPos.x && movingPos.y === fixedPos.y + 1) {
        const targetX = fixedPiece.currentX
        const targetY = fixedPiece.currentY + height
        if (isWithinThreshold(movingPiece, targetX, targetY)) {
            return { x: targetX, y: targetY }
        }
    }

    // Сосед снизу (movingPiece сверху от fixedPiece)
    if (movingPos.x === fixedPos.x && movingPos.y === fixedPos.y - 1) {
        const targetX = fixedPiece.currentX
        const targetY = fixedPiece.currentY - height
        if (isWithinThreshold(movingPiece, targetX, targetY)) {
            return { x: targetX, y: targetY }
        }
    }

    return null
}

/**
 * Проверяет, находится ли деталь в пределах порога прилипания
 */
function isWithinThreshold(
    piece: PuzzlePiece,
    targetX: number,
    targetY: number
): boolean {
    const distance = Math.sqrt(
        Math.pow(piece.currentX - targetX, 2) +
        Math.pow(piece.currentY - targetY, 2)
    )
    return distance <= SNAP_THRESHOLD
}

/**
 * Проверяет, правильно ли соединены две соседние детали
 * (для будущей проверки фигурных соединений)
 */
export function checkConnectorsMatch(
    piece1: PuzzlePiece,
    piece2: PuzzlePiece,
    direction: 'left' | 'right' | 'top' | 'bottom'
): boolean {
    // TODO: Здесь будет проверка соответствия выступов и впадин
    // Пока всегда возвращаем true
    return true
}