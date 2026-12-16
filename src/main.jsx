import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '~/App.jsx'
import CssBaseline from '@mui/material/CssBaseline'
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles'
import theme from '~/theme'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { ConfirmProvider } from 'material-ui-confirm'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { persistor, store } from './redux/store.js'
import { clearCurrentUser } from './redux/user/userSlice.js'
import { setAuthExpiredHandler } from './utils/authorizeAxios.js'

import { BrowserRouter } from 'react-router-dom'

setAuthExpiredHandler(() => store.dispatch(clearCurrentUser()))

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter basename='/'>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <CssVarsProvider theme={theme}>
          <ConfirmProvider
            defaultOptions={{
              confirmationButtonProps: { autoFocus: true, color: 'secondary', variant: 'outlined' },
              allowClose: false
          }}>
            <CssBaseline />
            <App />
            <ToastContainer position="bottom-left" />
          </ConfirmProvider>
        </CssVarsProvider>
      </PersistGate>
    </Provider>
  </BrowserRouter>
)
