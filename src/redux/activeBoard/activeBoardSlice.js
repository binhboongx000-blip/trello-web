import { createSlice , createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'
import { API_ROOT } from '~/utils/constants'


// Khởi tạo state ban đầu cho activeBoardSlice
const initialState = {
  currentActiveBoard: null,
}

export const fetchBoardDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoardDetails',
  async (boardId ) => {
    const response = await axios.get(`${API_ROOT}/v1/boards/${boardId}`)
      return response.data
  }
)

export const activeBoardSlice = createSlice({
  name: 'activeBoard',
  initialState,
  reducers: {
    updateCurrentActiveBoard: (state, action) => {
     let fullBoard = action.payload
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
     state.currentActiveBoard = fullBoard
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBoardDetailsAPI.fulfilled, (state, action) => {
      state.currentActiveBoard = action.payload
    })
  }
})

// Action creators are generated for each case reducer function
export const { updateCurrentActiveBoard } = activeBoardSlice.actions

export const selectCurrentActiveBoard = (state) => state.activeBoard.currentActiveBoard

export default activeBoardSlice.reducer
