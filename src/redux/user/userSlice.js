import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'
import authorizeAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'

const initialState = {
  currentUser: null,
  loginStatus: 'idle',
  loginError: null
}

export const loginUserAPI = createAsyncThunk(
  'user/loginUserAPI',
  async (data) => {
    const response = await authorizeAxiosInstance.post(`${API_ROOT}/v1/users/login`, data)
    return response.data?.user ?? response.data
  }
)

export const logoutUserAPI = createAsyncThunk(
  'user/logoutUserAPI',
  async (showSuccessMessage = true) => {
    const response = await authorizeAxiosInstance.delete(`${API_ROOT}/v1/users/logout`)
    if (showSuccessMessage) toast.success('Logged out successfully!')
    return response.data
  }
)

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearCurrentUser: (state) => {
      state.currentUser = null
      state.loginStatus = 'idle'
      state.loginError = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserAPI.pending, (state) => {
        state.loginStatus = 'loading'
        state.loginError = null
      })
      .addCase(loginUserAPI.fulfilled, (state, action) => {
        state.currentUser = action.payload
        state.loginStatus = 'succeeded'
      })
      .addCase(loginUserAPI.rejected, (state, action) => {
        state.loginStatus = 'failed'
        state.loginError = action.error.message ?? 'Login failed'
      })
      .addCase(logoutUserAPI.fulfilled, (state) => {
        state.currentUser = null
        state.loginStatus = 'idle'
        state.loginError = null
      })
  }
})

export const { clearCurrentUser } = userSlice.actions
export const selectCurrentUser = (state) => state.user.currentUser

export default userSlice.reducer
