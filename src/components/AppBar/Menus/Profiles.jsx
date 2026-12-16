import Box from '@mui/material/Box'
import React from 'react'
import Menu from '@mui/material/Menu'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import PersonAdd from '@mui/icons-material/PersonAdd'
import Settings from '@mui/icons-material/Settings'
import Logout from '@mui/icons-material/Logout'
import { useDispatch, useSelector } from 'react-redux'
import { useConfirm } from 'material-ui-confirm'
import { logoutUserAPI, selectCurrentUser } from '~/redux/user/userSlice'

const lightGreenHoverSx = {
  '&:hover': {
    color: '#81C784',
    backgroundColor: 'rgba(129, 199, 132, 0.14)',
    '& .MuiListItemIcon-root': { color: '#81C784' }
  }
}

function Profiles() {
  const dispatch = useDispatch()
  const confirm = useConfirm()
  const currentUser = useSelector(selectCurrentUser)
  const id = React.useId()
  const buttonId = `${id}-button`
  const menuId = `${id}-menu`
  const [anchorEl, setAnchorEl] = React.useState(null)
  const [logoutConfirmationPending, setLogoutConfirmationPending] = React.useState(false)
  const open = Boolean(anchorEl)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  };
  const handleClose = () => {
    setAnchorEl(null)
  }
  const handleLogout = () => {
    setLogoutConfirmationPending(true)
    handleClose()
  }
  const handleMenuExited = () => {
    if (!logoutConfirmationPending) return

    setLogoutConfirmationPending(false)
    window.requestAnimationFrame(() => {
      document.activeElement?.blur()
      confirm({
        title: 'Log out?',
        description: `Are you sure you want to log out${currentUser?.email ? ` of ${currentUser.email}` : ''}?`,
        confirmationText: 'Log out',
        cancellationText: 'Cancel',
        confirmationButtonProps: { color: 'error' }
      })
        .then(({ confirmed }) => {
          if (confirmed) dispatch(logoutUserAPI())
        })
        .catch(() => {})
    })
  }

    return (
      <Box>
        <Tooltip title="Account settings">
            <IconButton
            onClick={handleClick}
            size="small"
            sx={{ padding: 0 }}
            aria-controls={open ? 'account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open}
            >
            <Avatar
            sx={{ width: 36, height: 36 }}
            alt=" Anh Binh"
            src={currentUser?.avatar}
        />
            </IconButton>
        </Tooltip>
      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        TransitionProps={{ onExited: handleMenuExited }}
        slotProps={{
          list: {
            'aria-labelledby': buttonId
          },
        }}
      >
        <MenuItem sx={lightGreenHoverSx}>
          <Avatar
            sx={{ width: 28, height: 28, mr: 2}}
             src={currentUser?.avatar}
          /> Profile
        </MenuItem>
        <Divider />
        <MenuItem sx={lightGreenHoverSx}>
          <ListItemIcon>
            <PersonAdd fontSize="small" />
          </ListItemIcon>
          Add another account
        </MenuItem>
        <MenuItem sx={lightGreenHoverSx}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <MenuItem
          onClick={handleLogout}
          sx={{
            '&:hover': {
              color: 'error.main',
              '& .MuiListItemIcon-root': { color: 'error.main' }
            }
          }}
        >
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
      </Box>

    )
}

export default Profiles
