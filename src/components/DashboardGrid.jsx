'use client';

import { useState, useEffect, useRef } from 'react';
import WidgetShell from '@/components/WidgetShell';
import WidgetCatalog from '@/components/WidgetCatalog';

export default function DashboardGrid({ editMode, setEditMode }) {
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(null);
  const [ghost, setGhost] = useState(null);
  const [targetCell, setTargetCell] = useState(null);
  const [showCatalog, setShowCatalog] = useState(false);
  const [catalogCell, setCatalogCell] = useState(null);
  const gridRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  // Fetch widgets on mount
  useEffect(() => {
    const fetchWidgets = async () => {
      try {
        const res = await fetch('/api/widgets');
        if (!res.ok) throw new Error('Failed to fetch widgets');
        const data = await res.json();
        setWidgets(data.widgets);
      } catch (err) {
        console.error('Error fetching widgets:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWidgets();
  }, []);

  const saveLayout = async (updatedWidgets) => {
    try {
      const payload = updatedWidgets.map((w) => ({
        widget_type: w.widget_type,
        grid_x: w.grid_x,
        grid_y: w.grid_y,
        size: w.size,
        orientation: w.orientation,
      }));
      await fetch('/api/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ widgets: payload }),
      });
    } catch (err) {
      console.error('Error saving layout:', err);
    }
  };

  const getOccupiedCells = (excludeIds = []) => {
    const occupied = new Set();
    const excludeSet = new Set(Array.isArray(excludeIds) ? excludeIds : [excludeIds]);
    widgets.forEach((w) => {
      if (excludeSet.has(w.id)) return;
      const isVertical = w.orientation === 'vertical';
      if (w.size === 1) {
        occupied.add(`${w.grid_x},${w.grid_y}`);
      } else if (isVertical) {
        occupied.add(`${w.grid_x},${w.grid_y}`);
        occupied.add(`${w.grid_x},${w.grid_y + 1}`);
      } else {
        occupied.add(`${w.grid_x},${w.grid_y}`);
        occupied.add(`${w.grid_x + 1},${w.grid_y}`);
      }
    });
    return occupied;
  };

  const findWidgetAtCell = (col, row) => {
    return widgets.find((w) => {
      const isVertical = w.orientation === 'vertical';
      if (w.size === 1) {
        return w.grid_x === col && w.grid_y === row;
      } else if (isVertical) {
        return w.grid_x === col && (w.grid_y === row || w.grid_y + 1 === row);
      } else {
        return w.grid_y === row && (w.grid_x === col || w.grid_x + 1 === col);
      }
    });
  };

  const canSwap = (draggedId, targetId) => {
    const dragged = widgets.find((w) => w.id === draggedId);
    const target = widgets.find((w) => w.id === targetId);
    if (!dragged || !target) return false;

    const occupied = getOccupiedCells([draggedId, targetId]);

    // Check if target widget can fit at dragged widget's position
    const targetCells = [];
    if (target.size === 1) {
      targetCells.push([dragged.grid_x, dragged.grid_y]);
    } else if (target.orientation === 'vertical') {
      if (dragged.grid_y + 1 >= 3) return false;
      targetCells.push([dragged.grid_x, dragged.grid_y], [dragged.grid_x, dragged.grid_y + 1]);
    } else {
      if (dragged.grid_x + 1 >= 3) return false;
      targetCells.push([dragged.grid_x, dragged.grid_y], [dragged.grid_x + 1, dragged.grid_y]);
    }
    const targetFits = targetCells.every((cell) => !occupied.has(`${cell[0]},${cell[1]}`));

    // Check if dragged widget can fit at target widget's position
    const draggedCells = [];
    if (dragged.size === 1) {
      draggedCells.push([target.grid_x, target.grid_y]);
    } else if (dragged.orientation === 'vertical') {
      if (target.grid_y + 1 >= 3) return false;
      draggedCells.push([target.grid_x, target.grid_y], [target.grid_x, target.grid_y + 1]);
    } else {
      if (target.grid_x + 1 >= 3) return false;
      draggedCells.push([target.grid_x, target.grid_y], [target.grid_x + 1, target.grid_y]);
    }
    const draggedFits = draggedCells.every((cell) => !occupied.has(`${cell[0]},${cell[1]}`));

    return targetFits && draggedFits;
  };

  const canPlaceWidget = (x, y, size, orientation, excludeIds = []) => {
    const isVertical = orientation === 'vertical';
    const cells = [];
    if (size === 1) {
      cells.push([x, y]);
    } else if (isVertical) {
      if (y + 1 >= 3) return false; // Out of bounds
      cells.push([x, y], [x, y + 1]);
    } else {
      if (x + 1 >= 3) return false; // Out of bounds
      cells.push([x, y], [x + 1, y]);
    }

    const occupied = getOccupiedCells(excludeIds.length > 0 ? excludeIds : dragging);
    return cells.every((cell) => !occupied.has(`${cell[0]},${cell[1]}`));
  };

  const handleDragStart = (widgetId, e) => {
    setDragging(widgetId);
    const rect = gridRef.current?.getBoundingClientRect();
    dragOffsetRef.current = {
      x: e.clientX - (rect?.left || 0),
      y: e.clientY - (rect?.top || 0),
    };
    gridRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging || !gridRef.current) return;

    const rect = gridRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const cellWidth = rect.width / 3;
    const cellHeight = rect.height / 3;
    const col = Math.floor(x / cellWidth);
    const row = Math.floor(y / cellHeight);

    if (col >= 0 && col < 3 && row >= 0 && row < 3) {
      const widget = widgets.find((w) => w.id === dragging);
      const canPlace = canPlaceWidget(col, row, widget.size, widget.orientation);
      let status = 'valid'; // 'valid' (empty), 'swap' (occupied + swappable), 'invalid' (occupied + not swappable)

      if (!canPlace) {
        // Check if swap is possible
        const targetWidget = findWidgetAtCell(col, row);
        if (targetWidget && canSwap(widget.id, targetWidget.id)) {
          status = 'swap';
        } else {
          status = 'invalid';
        }
      }

      setTargetCell({ col, row, status });
      setGhost({ x: e.clientX, y: e.clientY });
    } else {
      setTargetCell(null);
    }
  };

  const handlePointerUp = () => {
    if (!dragging || !targetCell) {
      setDragging(null);
      setGhost(null);
      setTargetCell(null);
      return;
    }

    if (targetCell.status === 'valid') {
      // Normal placement on empty cell
      const updated = widgets.map((w) => {
        if (w.id === dragging) {
          return { ...w, grid_x: targetCell.col, grid_y: targetCell.row };
        }
        return w;
      });

      setWidgets(updated);
      saveLayout(updated);
    } else if (targetCell.status === 'swap') {
      // Swap with occupied widget
      const draggedWidget = widgets.find((w) => w.id === dragging);
      if (draggedWidget) {
        const targetWidget = findWidgetAtCell(targetCell.col, targetCell.row);
        if (targetWidget) {
          // Swap positions
          const updated = widgets.map((w) => {
            if (w.id === draggedWidget.id) {
              return { ...w, grid_x: targetWidget.grid_x, grid_y: targetWidget.grid_y };
            } else if (w.id === targetWidget.id) {
              return { ...w, grid_x: draggedWidget.grid_x, grid_y: draggedWidget.grid_y };
            }
            return w;
          });

          setWidgets(updated);
          saveLayout(updated);
        }
      }
    }
    // If status === 'invalid', do nothing (drop is rejected)

    setDragging(null);
    setGhost(null);
    setTargetCell(null);
  };

  const handleDelete = (widgetId) => {
    const updated = widgets.filter((w) => w.id !== widgetId);
    setWidgets(updated);
    saveLayout(updated);
  };

  const handleRotate = (widgetId) => {
    const widget = widgets.find((w) => w.id === widgetId);
    if (!widget || widget.size !== 2) return;

    const newOrientation = widget.orientation === 'horizontal' ? 'vertical' : 'horizontal';
    if (!canPlaceWidget(widget.grid_x, widget.grid_y, widget.size, newOrientation)) {
      // Can't rotate, not enough space
      return;
    }

    const updated = widgets.map((w) => {
      if (w.id === widgetId) {
        return { ...w, orientation: newOrientation };
      }
      return w;
    });

    setWidgets(updated);
    saveLayout(updated);
  };

  const WIDGET_SIZES = {
    net_worth: 2,
    spending_by_category: 2,
    balances: 1,
    recent_transactions: 1,
    cash_flow: 1,
  };

  const handleAddWidget = (widgetType) => {
    if (!catalogCell) return;

    const defaultSize = WIDGET_SIZES[widgetType] || 1;
    const newWidget = {
      widget_type: widgetType,
      grid_x: catalogCell.col,
      grid_y: catalogCell.row,
      size: defaultSize,
      orientation: 'horizontal',
    };

    // Optimistically add to UI, will get real ID from DB on next fetch
    const tempId = `temp-${Date.now()}`;
    const updated = [...widgets, { ...newWidget, id: tempId }];
    setWidgets(updated);
    saveLayout(updated);
    setShowCatalog(false);
    setCatalogCell(null);
  };

  if (loading) return <div className="flex items-center justify-center h-full text-gray-600">Loading dashboard...</div>;

  // Calculate empty cells (all 9 grid positions minus occupied ones)
  const occupied = getOccupiedCells();
  const emptyCells = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (!occupied.has(`${col},${row}`)) {
        emptyCells.push({ col, row });
      }
    }
  }

  return (
    <div
      ref={gridRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="grid grid-cols-3 gap-4 auto-rows-fr w-full h-full overflow-hidden relative"
    >
      {/* Render existing widgets */}
      {widgets.map((widget) => (
        <WidgetShell
          key={widget.id}
          widget={widget}
          editMode={editMode}
          onDelete={handleDelete}
          onRotate={handleRotate}
          onDragStart={handleDragStart}
          isDragging={dragging === widget.id}
        />
      ))}

      {/* Empty cells (only in edit mode) */}
      {editMode &&
        emptyCells.map(({ col, row }) => (
          <button
            key={`empty-${col}-${row}`}
            onClick={() => {
              setCatalogCell({ col, row });
              setShowCatalog(true);
            }}
            style={{
              gridColumnStart: col + 1,
              gridRowStart: row + 1,
            }}
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-[#2B85B1] dark:hover:border-[#4ca5d9] hover:bg-[#D5DFF1]/10 dark:hover:bg-[#2B85B1]/10 flex items-center justify-center text-2xl text-gray-400 dark:text-gray-500 hover:text-[#2B85B1] dark:hover:text-[#4ca5d9] transition"
            title="Click to add widget"
          >
            +
          </button>
        ))}

      {/* Target cell highlight */}
      {editMode && targetCell && dragging && (
        <div
          style={{
            gridColumnStart: targetCell.col + 1,
            gridRowStart: targetCell.row + 1,
          }}
          className={`rounded-lg pointer-events-none border-2 ${
            targetCell.status === 'valid'
              ? 'border-[#2B85B1] bg-[#2B85B1]/10'
              : targetCell.status === 'swap'
              ? 'border-[#E6AB6B] bg-[#E6AB6B]/10'
              : 'border-[#771851] bg-[#771851]/10'
          }`}
        />
      )}

      {/* Drag ghost */}
      {ghost && dragging && (
        <div
          style={{
            position: 'fixed',
            left: ghost.x,
            top: ghost.y,
            pointerEvents: 'none',
            zIndex: 1000,
          }}
          className="bg-[#2B85B1] text-white px-4 py-2 rounded shadow-lg opacity-75"
        >
          Moving...
        </div>
      )}

      {/* Catalog overlay */}
      {showCatalog && catalogCell && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <WidgetCatalog
            onAdd={handleAddWidget}
            onClose={() => setShowCatalog(false)}
            existingTypes={widgets.map((w) => w.widget_type)}
          />
        </div>
      )}
    </div>
  );
}
