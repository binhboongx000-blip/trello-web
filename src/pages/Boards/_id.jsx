import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import { isEmpty } from 'lodash'
import { toast } from 'react-toastify'
import AppBar from '~/components/AppBar/AppBar'
import BoardBar from './BoardsBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'
import {
  fetchBoardDetailsAPI,
  createNewCardAPI,
  createNewColumnAPI,
  deleteColumnAPI,
  updateBoardDetailsAPI,
  updateColumnDetailsAPI,
  updateCardDetailsAPI
} from '~/apis'
import { mapOrder } from '~/utilis/sorts'
import { generatePlaceholderCard } from '~/utilis/fomatter'

// Replace this with the board ID from the route when routing is added.
const BOARD_ID = '6b065fe0faf22d452a9b6ac0'

function Board() {
  const [board, setBoard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let isActive = true

    const loadBoard = async () => {
      try {
        const boardDetails = await fetchBoardDetailsAPI(BOARD_ID)
        boardDetails.columns = mapOrder(boardDetails.columns, boardDetails.columnOrderIds, '_id')

        boardDetails.columns.forEach(column => {
          if (isEmpty(column.cards)) {
            const placeholderCard = generatePlaceholderCard(column)
            column.cards = [placeholderCard]
            column.cardOrderIds = [placeholderCard._id]
          } else {
            column.cards = mapOrder(column.cards, column.cardOrderIds, '_id')
          }
        })

        if (isActive) setBoard(boardDetails)
      } catch (error) {
        console.error('Failed to fetch board details:', error)
        if (isActive) {
          setLoadError(error?.response?.data?.message ?? 'Failed to load this board.')
        }
      } finally {
        if (isActive) setLoading(false)
      }
    }

    loadBoard()
    return () => {
      isActive = false
    }
  }, [])

  const createNewColumn = async (columnData) => {
    if (!board?._id) throw new Error('Board is not loaded yet.')

    const createdColumn = await createNewColumnAPI({
      ...columnData,
      boardId: board._id
    })

    setBoard(previousBoard => {
      if (!previousBoard) return previousBoard
      return {
        ...previousBoard,
        columns: [...(previousBoard.columns ?? []), createdColumn],
        columnOrderIds: [...(previousBoard.columnOrderIds ?? []), createdColumn._id]
      }
    })

    return createdColumn
  }

  const createNewCard = async (columnId, cardData) => {
    if (!board?._id) throw new Error('Board is not loaded yet.')

    const createdCard = await createNewCardAPI({
      ...cardData,
      boardId: board._id,
      columnId
    })

    setBoard(previousBoard => {
      if (!previousBoard) return previousBoard

      return {
        ...previousBoard,
        columns: (previousBoard.columns ?? []).map(column => {
          if (column._id !== columnId) return column
          return {
            ...column,
            cards: [...(column.cards ?? []), createdCard],
            cardOrderIds: [...(column.cardOrderIds ?? []), createdCard._id]
          }
        })
      }
    })

    return createdCard
  }

  const deleteColumnDetails = async (columnId) => {
    try {
      const res = await deleteColumnAPI(columnId)

      setBoard(previousBoard => {
        if (!previousBoard) return previousBoard
        return {
          ...previousBoard,
          columns: (previousBoard.columns ?? []).filter(column => column._id !== columnId),
          columnOrderIds: (previousBoard.columnOrderIds ?? []).filter(id => id !== columnId)
        }
      })

      toast.success(res?.deleteResult ?? 'Column deleted successfully.', {
        position: 'bottom-right'
      })
      return res
    } catch (error) {
      toast.error(error?.response?.data?.message ?? 'Failed to delete column.', {
        position: 'bottom-right'
      })
      throw error
    }
  }

  const updateBoardColumnOrder = async (columnOrderIds) => {
    if (!board?._id) throw new Error('Board is not loaded yet.')

    const updatedBoard = await updateBoardDetailsAPI(board._id, { columnOrderIds })
    setBoard(previousBoard => previousBoard
      ? { ...previousBoard, ...updatedBoard, columnOrderIds }
      : previousBoard
    )
    return updatedBoard
  }

  const updateColumnCardOrder = async (columnId, cardOrderIds) => {
    const updatedColumn = await updateColumnDetailsAPI(columnId, { cardOrderIds })

    setBoard(previousBoard => {
      if (!previousBoard) return previousBoard
      return {
        ...previousBoard,
        columns: (previousBoard.columns ?? []).map(column => column._id === columnId
          ? { ...column, ...updatedColumn, cardOrderIds }
          : column
        )
      }
    })

    return updatedColumn
  }

  const updateCardColumn = async (cardId, columnId) => {
    const updatedCard = await updateCardDetailsAPI(cardId, { columnId })

    setBoard(previousBoard => {
      if (!previousBoard) return previousBoard

      let movedCard = null
      const columnsWithoutCard = (previousBoard.columns ?? []).map(column => {
        const cards = column.cards ?? []
        const card = cards.find(item => item._id === cardId)
        if (card) movedCard = { ...card, ...updatedCard, columnId }

        return {
          ...column,
          cards: cards.filter(item => item._id !== cardId),
          cardOrderIds: (column.cardOrderIds ?? []).filter(id => id !== cardId)
        }
      })

      if (!movedCard) return previousBoard

      return {
        ...previousBoard,
        columns: columnsWithoutCard.map(column => column._id === columnId
          ? {
              ...column,
              cards: [...column.cards, movedCard],
              cardOrderIds: [...column.cardOrderIds, cardId]
            }
          : column
        )
      }
    })

    return updatedCard
  }

  return (
    <Container disableGutters maxWidth={false} sx={{ height: '100vh' }}>
      <AppBar />

      {loading ? (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
          <CircularProgress />
        </Box>
      ) : loadError ? (
        <Alert severity="error" sx={{ m: 2 }}>{loadError}</Alert>
      ) : board ? (
        <>
          <BoardBar board={board} />
          <BoardContent
            board={board}
            createNewColumn={createNewColumn}
            createNewCard={createNewCard}
            deleteColumnDetails={deleteColumnDetails}
            updateBoardColumnOrder={updateBoardColumnOrder}
            updateColumnCardOrder={updateColumnCardOrder}
            updateCardColumn={updateCardColumn}
          />
        </>
      ) : null}
    </Container>
  )
}

export default Board
