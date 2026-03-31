import { create } from 'zustand'
import { findSnapPosition } from '../lib/puzzle/snapping'
import { type PuzzlePiece } from '../types/puzzle.types'
import { generatePieceShape, getEdgeType } from '../lib/puzzle/shapeGenerator'
import { PIECES_PER_ROW, PIECES_PER_COLUMN, PIECE_WIDTH, PIECE_HEIGHT } from '../config/puzzle.config'

/**
 * Интерфейс состояния игры
 */
interface PuzzleStore {
    // Состояние
    pieces: PuzzlePiece[]           // Все детали пазла
    isComplete: boolean              // Собрана ли игра
    moves: number                    // Количество ходов

    // Действия (actions)
    initGame: () => void            // Инициализация новой игры
    shufflePieces: () => void       // Перемешать детали
    movePiece: (id: string, x: number, y: number, isDragging: boolean) => void  // Переместить деталь
    checkComplete: () => void       // Проверить, собрана ли игра
}

/**
 * Генерация начальных позиций для деталей
 * Создает массив деталей в случайном порядке
 */
function generateInitialPieces(): PuzzlePiece[] {
    const pieces: PuzzlePiece[] = []

    // Сначала создаем все детали без форм
    for (let row = 0; row < PIECES_PER_COLUMN; row++) {
        for (let col = 0; col < PIECES_PER_ROW; col++) {
            pieces.push({
                id: `${col}-${row}`,
                correctPosition: { x: col, y: row },
                currentX: 100 + col * 35,  // Разбросанные позиции
                currentY: 100 + row * 35,
                width: PIECE_WIDTH,
                height: PIECE_HEIGHT,
                isPlaced: false
            })
        }
    }

    // Теперь для каждой детали определяем типы краев
    return pieces.map(piece => {
        const { x, y } = piece.correctPosition

        // Определяем типы краев на основе соседей
        const edgeTypes = {
            top: getEdgeType(x, y, PIECES_PER_ROW, PIECES_PER_COLUMN, (y > 0 && (x + y) % 2 === 0)),
            right: getEdgeType(x, y, PIECES_PER_ROW, PIECES_PER_COLUMN, (x < PIECES_PER_ROW - 1 && (x + y) % 2 === 1)),
            bottom: getEdgeType(x, y, PIECES_PER_ROW, PIECES_PER_COLUMN, (y < PIECES_PER_COLUMN - 1 && (x + y) % 2 === 0)),
            left: getEdgeType(x, y, PIECES_PER_ROW, PIECES_PER_COLUMN, (x > 0 && (x + y) % 2 === 1))
        }

        // Генерируем SVG path для формы
        const clipPath = generatePieceShape(PIECE_WIDTH, PIECE_HEIGHT, edgeTypes)

        return {
            ...piece,
            edgeTypes,
            clipPath
        }
    })
}

/**
 * Создаем store с Zustand
 */
export const usePuzzleStore = create<PuzzleStore>((set, get) => ({
    // Начальное состояние
    pieces: [],
    isComplete: false,
    moves: 0,

    // Инициализация игры
    initGame: () => {
        const pieces = generateInitialPieces()
        set({
            pieces,
            isComplete: false,
            moves: 0
        })
        console.log('Игра инициализирована. Деталей:', pieces.length)
    },

    // Перемешать детали
    shufflePieces: () => {
        const { pieces } = get()
        const shuffled = [...pieces]
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            const tempX = shuffled[i].currentX
            const tempY = shuffled[i].currentY
            shuffled[i].currentX = shuffled[j].currentX
            shuffled[i].currentY = shuffled[j].currentY
            shuffled[j].currentX = tempX
            shuffled[j].currentY = tempY

            shuffled[i].isPlaced = false
            shuffled[j].isPlaced = false
        }

        set({
            pieces: shuffled,
            moves: get().moves + 1,
            isComplete: false
        })
        console.log('Детали перемешаны')
    },

    // Переместить деталь с прилипанием
    movePiece: (id: string, x: number, y: number, isDragging: boolean = true) => {
        const { pieces } = get()

        const movingPiece = pieces.find(p => p.id === id)
        if (!movingPiece) return

        const tempPiece = { ...movingPiece, currentX: x, currentY: y }

        let finalX = x
        let finalY = y
        let shouldPlace = false

        if (!isDragging) {
            const snapPosition = findSnapPosition(tempPiece, pieces)
            if (snapPosition) {
                finalX = snapPosition.x
                finalY = snapPosition.y
                shouldPlace = true
            }
        }

        const updatedPieces = pieces.map(piece => {
            if (piece.id === id) {
                return {
                    ...piece,
                    currentX: finalX,
                    currentY: finalY,
                    isPlaced: shouldPlace
                }
            }
            return piece
        })

        set({
            pieces: updatedPieces,
            moves: get().moves + (isDragging ? 0 : 1)
        })

        get().checkComplete()
    },

    // Проверить, все ли детали на своих местах
    checkComplete: () => {
        const { pieces } = get()

        const allPlaced = pieces.every(piece => {
            const correctX = piece.correctPosition.x * piece.width
            const correctY = piece.correctPosition.y * piece.height
            const tolerance = 5
            const isXCorrect = Math.abs(piece.currentX - correctX) <= tolerance
            const isYCorrect = Math.abs(piece.currentY - correctY) <= tolerance
            return isXCorrect && isYCorrect
        })

        if (allPlaced && !get().isComplete) {
            set({ isComplete: true })
            console.log('🎉 ПАЗЛ СОБРАН! Ходов:', get().moves)
        }
    }
}))