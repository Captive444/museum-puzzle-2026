import { useEffect, useState } from 'react'
import { usePuzzleStore } from './store/puzzleStore'
import { PIECE_WIDTH, PIECE_HEIGHT } from './config/puzzle.config'

function App() {
  const { pieces, isComplete, moves, initGame, shufflePieces, movePiece } = usePuzzleStore()
  const [draggedPiece, setDraggedPiece] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  // Инициализируем игру при загрузке
  useEffect(() => {
    initGame()
  }, [initGame])

  // Обработчик начала перетаскивания
  const handleDragStart = (e: React.MouseEvent, pieceId: string) => {
    const piece = pieces.find(p => p.id === pieceId)
    if (!piece) return

    const rect = (e.target as HTMLElement).getBoundingClientRect()
    const offsetX = e.clientX - rect.left
    const offsetY = e.clientY - rect.top

    setDraggedPiece(pieceId)
    setDragOffset({ x: offsetX, y: offsetY })

      (e.target as HTMLElement).style.cursor = 'grabbing'
    e.preventDefault()
  }

  // Обработчик перемещения
  const handleDragMove = (e: React.MouseEvent) => {
    if (!draggedPiece) return

    const container = document.getElementById('game-board')
    if (!container) return

    const rect = container.getBoundingClientRect()
    let x = e.clientX - rect.left - dragOffset.x
    let y = e.clientY - rect.top - dragOffset.y

    x = Math.max(0, Math.min(x, 1000 - PIECE_WIDTH))
    y = Math.max(0, Math.min(y, 750 - PIECE_HEIGHT))

    movePiece(draggedPiece, x, y, true)
  }

  // Обработчик окончания перетаскивания
  const handleDragEnd = () => {
    if (draggedPiece) {
      const piece = pieces.find(p => p.id === draggedPiece)
      if (piece) {
        movePiece(draggedPiece, piece.currentX, piece.currentY, false)
      }
    }
    setDraggedPiece(null)
    document.body.style.cursor = 'default'
  }

  return (
    <div
      className="min-h-screen bg-gray-900 p-8"
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
    >
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-4 text-center">
          Museum Puzzle
        </h1>

        <div className="bg-gray-800 rounded-lg p-4 mb-6 flex justify-between items-center">
          <div className="text-white">
            <span className="font-bold">Деталей:</span> {pieces.length}
          </div>
          <div className="text-white">
            <span className="font-bold">Ходов:</span> {moves}
          </div>
          <div className="text-white">
            <span className="font-bold">Статус:</span>{' '}
            {isComplete ? '✅ СОБРАН!' : '🔄 В процессе'}
          </div>
          <button
            onClick={shufflePieces}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
          >
            Перемешать
          </button>
        </div>

        <div
          id="game-board"
          className="bg-gray-800 rounded-lg relative mx-auto cursor-crosshair"
          style={{
            width: 1000,
            height: 750,
            border: '2px solid #4a5568',
            overflow: 'hidden'
          }}
        >
          {pieces.map((piece) => (
            <div
              key={piece.id}
              className="absolute cursor-grab flex items-center justify-center shadow-lg transition-all"
              style={{
                left: piece.currentX,
                top: piece.currentY,
                width: piece.width,
                height: piece.height,
                opacity: piece.isPlaced ? 0.95 : 1,
                zIndex: draggedPiece === piece.id ? 10 : 1,
                cursor: draggedPiece === piece.id ? 'grabbing' : 'grab',
                clipPath: piece.clipPath ? `path("${piece.clipPath}")` : undefined,
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                border: '2px solid white',
                borderRadius: piece.clipPath ? 0 : '8px'
              }}
              onMouseDown={(e) => handleDragStart(e, piece.id)}
            >
              <span className="text-white text-xs font-bold opacity-75">
                {piece.id}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 bg-gray-800 rounded-lg p-4">
          <p className="text-gray-400 text-sm text-center">
            💡 Перетащи деталь близко к правильному месту — она прилипнет
          </p>
        </div>
      </div>
    </div>
  )
}

export default App