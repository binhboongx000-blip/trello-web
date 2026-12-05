import Container from '@mui/material/Container'
import AppBar from '~/components/AppBar/AppBar'
import BoardBar from  './BoardsBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'
import { useEffect, useState } from 'react'
import {
  fetchBoardDetailsAPI,
  createNewCardAPI,
  createNewColumnAPI,
  updateBoardDetailsAPI,
  updateColumnDetailsAPI,
  updateCardDetailsAPI
} from '~/apis'

function Board() {
  const [ board, setBoard ] = useState(null)
  useEffect(() => {
    const boardID = '6b065fe0faf22d452a9b6ac0'
    fetchBoardDetailsAPI(boardID).then(board => {
      setBoard(board)
    }).catch(error => {
      console.error('Failed to fetch board details:', error)
    })
  }, [])

  const createNewColumn = async (newColumnData) => {
    const createdColumn = await createNewColumnAPI({
      ...newColumnData,
      boardId: board._id
    })

    const newBoard = {
      ...board,
      columns: [...(board.columns ?? [])],
      columnOrderIds: [...(board.columnOrderIds ?? [])]
    }
    newBoard.columns.push(createdColumn)
    newBoard.columnOrderIds.push(createdColumn._id)
    setBoard(newBoard)
    return createdColumn
  }

  const createNewCard = async (columnId, newCardData) => {
    const createdCard = await createNewCardAPI({
      ...newCardData,
      boardId: board._id,
      columnId
    })

    const newBoard = {
      ...board,
      columns: (board.columns ?? []).map(column => ({
        ...column,
        cards: [...(column.cards ?? [])],
        cardOrderIds: [...(column.cardOrderIds ?? [])]
      }))
    }
    const columnToUpdate = newBoard.columns.find(
      column => column._id === createdCard.columnId
    )

    if (columnToUpdate) {
      columnToUpdate.cards.push(createdCard)
      columnToUpdate.cardOrderIds.push(createdCard._id)
    }
    setBoard(newBoard)
    return createdCard
  }

  const updateBoardColumnOrder = async (columnOrderIds) => {
    const updatedBoard = await updateBoardDetailsAPI(board._id, { columnOrderIds })
    setBoard(previousBoard => ({ ...previousBoard, ...updatedBoard }))
    return updatedBoard
  }

  const updateColumnCardOrder = async (columnId, cardOrderIds) => {
    const updatedColumn = await updateColumnDetailsAPI(columnId, { cardOrderIds })
    setBoard(previousBoard => ({
      ...previousBoard,
      columns: previousBoard.columns.map(column =>
        column._id === columnId ? { ...column, ...updatedColumn } : column
      )
    }))
    return updatedColumn
  }

  const updateCardColumn = async (cardId, columnId) => {
    const updatedCard = await updateCardDetailsAPI(cardId, { columnId })
    setBoard(previousBoard => {
      let cardToMove = null
      const columnsWithoutCard = previousBoard.columns.map(column => {
        const card = (column.cards ?? []).find(item => item._id === cardId)
        if (card) cardToMove = { ...card, ...updatedCard }
        return {
          ...column,
          cards: (column.cards ?? []).filter(item => item._id !== cardId)
        }
      })

      return {
        ...previousBoard,
        columns: columnsWithoutCard.map(column => column._id === columnId && cardToMove
          ? { ...column, cards: [...column.cards, cardToMove] }
          : column
        )
      }
    })
    return updatedCard
  }

  return (
    <Container disableGutters maxWidth={false} sx={{ height: '100vh'}}>
      <AppBar />
      <BoardBar board={board} />
      {board && <BoardContent
        board={board}
        createNewColumn={createNewColumn}
        createNewCard={createNewCard}
        updateBoardColumnOrder={updateBoardColumnOrder}
        updateColumnCardOrder={updateColumnCardOrder}
        updateCardColumn={updateCardColumn}
      />}
    </Container>
  )
}

export default Board
