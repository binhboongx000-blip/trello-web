import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import authorizeAxiosInstance from '~/utils/authorizeAxios'
import { isEmpty } from 'lodash'
import { API_ROOT } from '~/utils/constants'
import { generatePlaceholderCard } from '~/utils/fomatter'
import { mapOrder } from '~/utils/sorts'

const initialState = {
  currentActiveBoard: null
}

const prepareBoard = (board) => {
  if (!board) return null

  const columns = mapOrder(board.columns ?? [], board.columnOrderIds ?? [], '_id').map(column => {
    const cards = mapOrder(column.cards ?? [], column.cardOrderIds ?? [], '_id')
    if (isEmpty(cards)) {
      const placeholderCard = generatePlaceholderCard(column)
      return { ...column, cards: [placeholderCard], cardOrderIds: [placeholderCard._id] }
    }
    return { ...column, cards }
  })

  return { ...board, columns }
}

export const fetchBoardDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoardDetails',
  async (boardId) => {
    const response = await authorizeAxiosInstance.get(`${API_ROOT}/v1/boards/${boardId}`)
    return response.data
  }
)

export const activeBoardSlice = createSlice({
  name: 'activeBoard',
  initialState,
  reducers: {
    updateCurrentActiveBoard: (state, action) => {
      state.currentActiveBoard = prepareBoard(action.payload)
    },
    addColumnToCurrentActiveBoard: (state, action) => {
      if (!state.currentActiveBoard) return
      const column = action.payload
      state.currentActiveBoard.columns.push(column)
      state.currentActiveBoard.columnOrderIds = [
        ...(state.currentActiveBoard.columnOrderIds ?? []),
        column._id
      ]
    },
    addCardToCurrentActiveBoard: (state, action) => {
      if (!state.currentActiveBoard) return
      const { columnId, card } = action.payload
      const column = state.currentActiveBoard.columns.find(item => item._id === columnId)
      if (!column) return
      column.cards = (column.cards ?? []).filter(item => !item.Fe_PlacehoderCard)
      column.cards.push(card)
      column.cardOrderIds = [...(column.cardOrderIds ?? []).filter(id => id !== card._id), card._id]
    },
    removeColumnFromCurrentActiveBoard: (state, action) => {
      if (!state.currentActiveBoard) return
      const columnId = action.payload
      state.currentActiveBoard.columns = state.currentActiveBoard.columns.filter(column => column._id !== columnId)
      state.currentActiveBoard.columnOrderIds = (state.currentActiveBoard.columnOrderIds ?? []).filter(id => id !== columnId)
    },
    setBoardColumnOrder: (state, action) => {
      if (!state.currentActiveBoard) return
      const columnOrderIds = action.payload
      state.currentActiveBoard.columnOrderIds = columnOrderIds
      state.currentActiveBoard.columns = mapOrder(state.currentActiveBoard.columns, columnOrderIds, '_id')
    },
    setColumnCardOrder: (state, action) => {
      if (!state.currentActiveBoard) return
      const { columnId, cardOrderIds } = action.payload
      const column = state.currentActiveBoard.columns.find(item => item._id === columnId)
      if (!column) return
      column.cardOrderIds = cardOrderIds
      column.cards = mapOrder((column.cards ?? []).filter(card => !card.Fe_PlacehoderCard), cardOrderIds, '_id')
      if (isEmpty(column.cards)) {
        const placeholderCard = generatePlaceholderCard(column)
        column.cards = [placeholderCard]
        column.cardOrderIds = [placeholderCard._id]
      }
    },
    moveCardToColumn: (state, action) => {
      if (!state.currentActiveBoard) return
      const { cardId, columnId, updatedCard } = action.payload
      let movedCard = null

      state.currentActiveBoard.columns.forEach(column => {
        const card = (column.cards ?? []).find(item => item._id === cardId)
        if (card) movedCard = { ...card, ...updatedCard, columnId }
        column.cards = (column.cards ?? []).filter(item => item._id !== cardId)
        column.cardOrderIds = (column.cardOrderIds ?? []).filter(id => id !== cardId)
      })

      const targetColumn = state.currentActiveBoard.columns.find(column => column._id === columnId)
      if (!movedCard || !targetColumn) return
      targetColumn.cards = (targetColumn.cards ?? []).filter(card => !card.Fe_PlacehoderCard)
      targetColumn.cards.push(movedCard)
      targetColumn.cardOrderIds = [...(targetColumn.cardOrderIds ?? []).filter(id => id !== cardId), cardId]
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBoardDetailsAPI.fulfilled, (state, action) => {
      state.currentActiveBoard = prepareBoard(action.payload)
    })
  }
})

export const {
  updateCurrentActiveBoard,
  addColumnToCurrentActiveBoard,
  addCardToCurrentActiveBoard,
  removeColumnFromCurrentActiveBoard,
  setBoardColumnOrder,
  setColumnCardOrder,
  moveCardToColumn
} = activeBoardSlice.actions

export const selectCurrentActiveBoard = (state) => state.activeBoard.currentActiveBoard

export default activeBoardSlice.reducer
