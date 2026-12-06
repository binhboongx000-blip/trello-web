import Box from '@mui/material/Box'
import ListColumns from './ListColumns/ListColumns'
import { mapOrder } from '~/utilis/sorts'
import { DndContext, pointerWithin, rectIntersection, useSensor, useSensors, DragOverlay } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useEffect, useState } from 'react'
import { isEmpty } from 'lodash'

import { MouseSensor, TouchSensor } from '~/customLibraries/DndKitSensors'

import Column from './ListColumns/Column/Column'
import Card, { CardPreview } from './ListColumns/Column/ListCards/Card/Card'
import { generatePlaceholderCard } from '~/utilis/fomatter'


const ACTIVE_DRAG_ITEM_TYPE = {
  COLUMN: 'ACTIVE_DRAG_ITEM_TYPE_COLUMN',
  CARD: 'ACTIVE_DRAG_ITEM_TYPE_CARD'
}

const pointerFirstCollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args)
  const cardCollisions = pointerCollisions.filter(collision =>
    collision.data?.droppableContainer?.data?.current?.columnId
  )
  if (cardCollisions.length) return cardCollisions
  return pointerCollisions.length ? pointerCollisions : rectIntersection(args)
}

function BoardContent({
  board,
  createNewColumn,
  createNewCard,
  updateBoardColumnOrder,
  updateColumnCardOrder,
  updateCardColumn,
  deleteColumnDetails
}) {
  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 10 } })
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 500 } })
  const sensors = useSensors(mouseSensor, touchSensor)

  const [orderedColumns, setOrderedColumns] = useState([])
  const [activeDragItemType, setActiveDragItemType] = useState(null)
  const [activeDragItemData, setActiveDragItemData] = useState(null)
  const [initialColumns, setInitialColumns] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)

  useEffect(() => {
    const columns = mapOrder(board?.columns, board?.columnOrderIds, '_id').map(column => {
      const orderedCards = isEmpty(column?.cardOrderIds)
        ? (column?.cards ?? [])
        : mapOrder(column?.cards, column?.cardOrderIds, '_id')
      const cards = orderedCards.filter(card => !card?.Fe_PlacehoderCard)
      const normalizedCards = isEmpty(cards) ? [generatePlaceholderCard(column)] : cards
      return {
        ...column,
        cards: normalizedCards,
        cardOrderIds: cards.map(card => card._id)
      }
    })
    setOrderedColumns(columns)
  }, [board])

  // Move a card between columns while dragging so its final position is visible on drop.
  const moveCardBetweenDifferentColumns = (
    overColumn,
    overCardId,
    active,
    over,
    activeColumn,
    activeDraggingCardId,
    activeDraggingCardData
  ) => {
    setOrderedColumns(prevColumns => {
      const cardId = activeDraggingCardId ?? active?.id
      const sourceColumnIndex = prevColumns.findIndex(column =>
        column?._id === activeColumn?._id || column?.cards?.some(card => card?._id === cardId)
      )
      const targetColumnIndex = prevColumns.findIndex(column => column?._id === overColumn?._id)

      if (sourceColumnIndex === -1 || targetColumnIndex === -1 || sourceColumnIndex === targetColumnIndex) {
        return prevColumns
      }

      const sourceColumn = prevColumns[sourceColumnIndex]
      const targetColumn = prevColumns[targetColumnIndex]
      const sourceCards = (sourceColumn.cards ?? []).filter(card => !card?.Fe_PlacehoderCard)
      const activeCardIndex = sourceCards.findIndex(card => card?._id === cardId)
      if (activeCardIndex === -1) return prevColumns

      const [activeCard] = sourceCards.splice(activeCardIndex, 1)
      const targetCards = (targetColumn.cards ?? []).filter(card => !card?.Fe_PlacehoderCard)
      const overCardIndex = targetCards.findIndex(card => card?._id === overCardId)
      const activeRect = active?.rect?.current?.translated
      const isBelowOverCard = overCardIndex !== -1 && activeRect && over?.rect &&
        activeRect.top + activeRect.height / 2 > over.rect.top + over.rect.height / 2
      const insertionIndex = isEmpty(targetCards) || overCardIndex === -1
        ? targetCards.length
        : overCardIndex + (isBelowOverCard ? 1 : 0)
      targetCards.splice(insertionIndex, 0, {
        ...(activeCard ?? activeDraggingCardData),
        columnId: targetColumn._id
      })

      const nextColumns = [...prevColumns]
      const sourceCardsWithPlaceholder = isEmpty(sourceCards)
        ? [generatePlaceholderCard(sourceColumn)]
        : sourceCards
      nextColumns[sourceColumnIndex] = {
        ...sourceColumn,
        cards: sourceCardsWithPlaceholder,
        cardOrderIds: sourceCards.map(card => card._id)
      }
      nextColumns[targetColumnIndex] = {
        ...targetColumn,
        cards: targetCards,
        cardOrderIds: targetCards.map(card => card._id)
      }
      return nextColumns
    })
  }

  const handleDragStart = (event) => {
    // Column updates below are immutable, so the current array is a safe rollback snapshot.
    setInitialColumns(orderedColumns)
    setActiveDragItemType(event?.active?.data?.current?.columnId ? ACTIVE_DRAG_ITEM_TYPE.CARD : ACTIVE_DRAG_ITEM_TYPE.COLUMN)
    setActiveDragItemData(event?.active?.data?.current)
  }

  const handleDragOver = (event) => {
    if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN) return
    const { active, over } = event
    if (!active || !over) return

    const activeColumn = orderedColumns.find(column =>
      column?.cards?.some(card => card?._id === active.id)
    )
    const overColumn = orderedColumns.find(column =>
      column?._id === over.id || column?.cards?.some(card => card?._id === over.id)
    )
    // Same-column ordering is committed on drop to avoid rerendering the board on every move.
    if (active.id !== over.id && activeColumn && overColumn && activeColumn._id !== overColumn._id) {
      moveCardBetweenDifferentColumns(
        overColumn,
        over.id,
        active,
        over,
        activeColumn,
        activeDragItemData?._id,
        activeDragItemData
      )
    }
  }

  const handleCardDragEnd = ({ active, over }) => {
    if (!over) {
      if (initialColumns) setOrderedColumns(initialColumns)
      return
    }

    const cardId = activeDragItemData?._id ?? active.id
    const sourceColumn = initialColumns?.find(column =>
      column?.cards?.some(card => card?._id === cardId)
    )
    const currentColumn = orderedColumns.find(column =>
      column?.cards?.some(card => card?._id === cardId)
    )

    if (sourceColumn && currentColumn && sourceColumn._id !== currentColumn._id) {
      const updatedSourceColumn = orderedColumns.find(column => column._id === sourceColumn._id)
      Promise.all([
        updateColumnCardOrder(updatedSourceColumn._id, updatedSourceColumn.cardOrderIds),
        updateColumnCardOrder(currentColumn._id, currentColumn.cardOrderIds),
        updateCardColumn(cardId, currentColumn._id)
      ]).catch(error => {
        setOrderedColumns(initialColumns)
        console.error('Failed to move card between columns:', error)
      })
      return
    }

    const activeColumn = orderedColumns.find(column =>
      column?.cards?.some(card => card?._id === active.id)
    )
    const overColumn = orderedColumns.find(column =>
      column?._id === over.id || column?.cards?.some(card => card?._id === over.id)
    )

    if (activeColumn && overColumn && activeColumn._id !== overColumn._id) {
      moveCardBetweenDifferentColumns(
        overColumn,
        over.id,
        active,
        over,
        activeColumn,
        activeDragItemData?._id,
        activeDragItemData
      )
      return
    }

    const columnIndex = orderedColumns.findIndex(column => column._id === activeColumn?._id)
    if (columnIndex === -1) return

    const column = orderedColumns[columnIndex]
    const cards = column.cards.filter(card => !card?.Fe_PlacehoderCard)
    const oldIndex = cards.findIndex(card => card?._id === active.id)
    const newIndex = cards.findIndex(card => card?._id === over.id)
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return

    const reorderedCards = arrayMove(cards, oldIndex, newIndex)
    const nextColumns = [...orderedColumns]
    nextColumns[columnIndex] = {
      ...column,
      cards: reorderedCards,
      cardOrderIds: reorderedCards.map(card => card._id)
    }
    setOrderedColumns(nextColumns)
    updateColumnCardOrder(column._id, nextColumns[columnIndex].cardOrderIds).catch(error => {
      setOrderedColumns(orderedColumns)
      console.error('Failed to update column card order:', error)
    })
  }

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.CARD) {
      handleCardDragEnd({ active, over })
    } else if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN && over && active.id !== over.id) {
      const oldIndex = orderedColumns.findIndex(c => c._id === active.id)
      const newIndex = orderedColumns.findIndex(c => c._id === over.id)
      if (oldIndex !== -1 && newIndex !== -1) {
        const dndOrderedColumns = arrayMove(orderedColumns, oldIndex, newIndex)
        setOrderedColumns(dndOrderedColumns)
        updateBoardColumnOrder(dndOrderedColumns.map(column => column._id)).catch(error => {
          setOrderedColumns(orderedColumns)
          console.error('Failed to update board column order:', error)
        })
      }
    }

    setActiveDragItemType(null)
    setActiveDragItemData(null)
    setInitialColumns(null)
  }

  const handleDragCancel = () => {
    if (initialColumns) setOrderedColumns(initialColumns)
    setActiveDragItemType(null)
    setActiveDragItemData(null)
    setInitialColumns(null)
  }

  return (
    <DndContext
      collisionDetection={pointerFirstCollisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      sensors={sensors}>
      <Box sx={{
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#34495e': '#1976d2'),
          width: '100%',
          height: (theme) => theme.trello.boardcontentheight,
          p: '10px 0'
        }}>
        <ListColumns
          columns={orderedColumns}
          selectedItem={selectedItem}
          onSelectItem={setSelectedItem}
          createNewColumn= {createNewColumn}
          createNewCard={createNewCard}
          deleteColumnDetails={deleteColumnDetails}
        />
        <DragOverlay
          adjustScale={false}
          dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}
        >
          {activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN && <Column column={activeDragItemData} createNewCard={createNewCard} />}
          {activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.CARD && <CardPreview card={activeDragItemData} />}
        </DragOverlay>
      </Box>
    </DndContext>
  )
}

export default BoardContent
