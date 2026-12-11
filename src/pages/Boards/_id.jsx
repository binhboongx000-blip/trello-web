import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import AppBar from '~/components/AppBar/AppBar'
import BoardBar from './BoardsBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'
import {
  updateBoardDetailsAPI,
  updateColumnDetailsAPI,
  updateCardDetailsAPI
} from '~/apis'
import {
  fetchBoardDetailsAPI,
  selectCurrentActiveBoard,
  setBoardColumnOrder,
  setColumnCardOrder,
  moveCardToColumn
} from '~/redux/activeBoard/activeBoardSlice'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'

// Replace this with the board ID from the route when routing is added.


function Board() {
  const board = useSelector(selectCurrentActiveBoard)
  const { boardId } = useParams()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const dispatch = useDispatch()


  useEffect(() => {
    let isActive = true

    const loadBoard = async () => {
      try {
        await dispatch(fetchBoardDetailsAPI(boardId)).unwrap()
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
  }, [dispatch, boardId])

  const updateBoardColumnOrder = async (columnOrderIds) => {
    if (!board?._id) throw new Error('Board is not loaded yet.')

    const updatedBoard = await updateBoardDetailsAPI(board._id, { columnOrderIds })
    dispatch(setBoardColumnOrder(columnOrderIds))
    return updatedBoard
  }

  const updateColumnCardOrder = async (columnId, cardOrderIds) => {
    const updatedColumn = await updateColumnDetailsAPI(columnId, { cardOrderIds })
    dispatch(setColumnCardOrder({ columnId, cardOrderIds }))

    return updatedColumn
  }

  const updateCardColumn = async (cardId, columnId) => {
    const updatedCard = await updateCardDetailsAPI(cardId, { columnId })

    dispatch(moveCardToColumn({ cardId, columnId, updatedCard }))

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
