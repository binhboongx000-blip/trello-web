import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Column from './Column/Column'
import NoteAddIcon from '@mui/icons-material/NoteAdd'
import TextField from '@mui/material/TextField'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import { toast } from 'react-toastify'


function ListColumns({ columns, selectedItem, onSelectItem, createNewColumn, createNewCard, deleteColumnDetails }) {
  const [openNewColumnFrom, setOpenNewColumnFrom] = useState(false)
  const toggleOpenNewColumnFrom = () => setOpenNewColumnFrom(!openNewColumnFrom)

  const [newColumnTitle, setNewColumnTitle] = useState('')
  const addNewColumn = async () =>{
    if (!newColumnTitle){
      toast.error('please enter column title')
      return
    }
    const newColumnData = {
      title: newColumnTitle
    }
    await createNewColumn(newColumnData)

    toggleOpenNewColumnFrom()
    setOpenNewColumnFrom('')

  }

  return (
    <SortableContext items={columns?.map(c => c._id)} strategy={horizontalListSortingStrategy}>
    <Box sx={{  
          bgcolor: 'inherit',
          width: '100%',
          height: '100%',
          display: 'flex',
          overflowX: 'auto',
          overflowY: 'hidden',
          '&::-webkit-scrollbar': { height: '8px' },
          '&::-webkit-scrollbar-thumb': {
          backgroundColor: '#aeb4c0',
          borderRadius: '8px'
          },
          '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#dcdde1' }
        }}>
      {columns?.map(column => (
        <Column
          key={column._id}
          column={column}
          selectedItem={selectedItem}
          onSelectItem={onSelectItem}
          createNewCard={createNewCard}
          deleteColumnDetails={deleteColumnDetails}
        />
      ))}
        
        {/* Box add new column */}
        {!openNewColumnFrom
          ?<Box onClick= {toggleOpenNewColumnFrom } sx={{
            minWidth: '250px',
            maxWidth: '250px',
            mx: 2,
            borderRadius: '6px',
            height:'fit-content',
            bgcolor: '#ffffff3d'

          }}>
            <Button
            startIcon={<NoteAddIcon />}
            sx={{
                color: 'white',
                width: '100%',
                justifyContent: 'flex-start',
                pl: 2.5,
                py: 1.,
            }}
            >
                Add new column
            </Button>
    
          </Box>
          :<Box sx={{
            minWidth: '250px',
            maxWidth: '250px',
            mx: 2,
            p: 1,
            borderRadius: '6px',
            height: 'fit-content',
            bgcolor: '#ffffff3d',
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }}>
            <TextField
              label="Enter column title..."
              type="text"
              size="small"
              variant='outlined'
              autoFocus
              value={newColumnTitle}
              onChange={(e) => {
                setNewColumnTitle(e.target.value)
              }}
            
              sx={{
                '& laber': { color: 'white' },
                '& input': { color: 'white' },
                '& laber.Mui-focused': { color: 'white' },
                '& .MuiOutlinedInput-root':{
                  '& fieldset': { borderColor: 'white'},
                  '&:hover fieldset': { borderColor: 'white'},
                  '& .Mui-focused fieldset': { borderColor: 'white'}
                }
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1}}> 
              <Button
                onClick={addNewColumn}
                variant="contained" color="success" size="small"
                sx={{
                  boxShadow:'none',
                  boder:'0.5px soild',
                  borderColor: (theme) =>theme.palette.success.main,
                  '&:hover': { bgcolor: (theme) => theme.palette.success.main}
                }}
              >Add column</Button>
              <CloseIcon
                fontSize="small"
                sx={{ color: 'white', cursor: 'pointer',
                  '&:hover': { color: (theme) => theme.palette.warning.light}
                 }}
                onClick={toggleOpenNewColumnFrom }
                />
            </Box>
          </Box>
        }
      

    </Box>  
    </SortableContext> 
  )
}

export default ListColumns
