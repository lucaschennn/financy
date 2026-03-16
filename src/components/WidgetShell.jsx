'use client';

import { useState } from 'react';
import BalancesWidget from '@/components/widgets/BalancesWidget';
import NetWorthWidget from '@/components/widgets/NetWorthWidget';
import RecentTransactionsWidget from '@/components/widgets/RecentTransactionsWidget';
import SpendingByCategoryWidget from '@/components/widgets/SpendingByCategoryWidget';
import CashFlowWidget from '@/components/widgets/CashFlowWidget';

const WIDGET_COMPONENTS = {
  balances: BalancesWidget,
  net_worth: NetWorthWidget,
  recent_transactions: RecentTransactionsWidget,
  spending_by_category: SpendingByCategoryWidget,
  cash_flow: CashFlowWidget,
};

export default function WidgetShell({ widget, editMode, onDelete, onRotate, onDragStart, isDragging: isBeingDragged }) {
  const [isDragging, setIsDragging] = useState(false);

  const Component = WIDGET_COMPONENTS[widget.widget_type];
  if (!Component) return null;

  const isSize2 = widget.size === 2;
  const isVertical = widget.orientation === 'vertical';

  // Explicit grid positioning (1-indexed CSS Grid)
  const gridColumnStart = widget.grid_x + 1;
  const gridColumnEnd = isSize2 && !isVertical ? widget.grid_x + 3 : 'auto';
  const gridRowStart = widget.grid_y + 1;
  const gridRowEnd = isSize2 && isVertical ? widget.grid_y + 3 : 'auto';

  return (
    <div
      style={{ gridColumnStart, gridColumnEnd, gridRowStart, gridRowEnd }}
      className={`bg-white dark:bg-[#1a2744] rounded-lg shadow-md border border-l-4 border-l-[#2B85B1] border-gray-200 dark:border-gray-700 p-6 relative group overflow-hidden flex flex-col min-h-0 transition-opacity ${
        isBeingDragged ? 'opacity-40' : ''
      }`}
    >
      {/* Edit mode overlay */}
      {editMode && (
        <>
          {/* Drag handle */}
          <div
            onPointerDown={(e) => {
              e.preventDefault();
              setIsDragging(true);
              onDragStart?.(widget.id, e);
            }}
            onPointerUp={() => setIsDragging(false)}
            style={{ touchAction: 'none' }}
            className="absolute top-0 left-0 right-0 h-6 bg-[#2B85B1] cursor-grab active:cursor-grabbing hover:bg-[#1e5a7a] transition-all z-10"
            title="Drag to move"
          />

          {/* Delete button */}
          <button
            onClick={() => onDelete?.(widget.id)}
            className="absolute top-2 right-2 p-1 bg-[#771851] text-white rounded hover:bg-[#5a0f3d] transition text-sm font-bold z-10"
            title="Delete widget"
          >
            ✕
          </button>

          {/* Rotate button (only for size-2 widgets) */}
          {isSize2 && (
            <button
              onClick={() => onRotate?.(widget.id)}
              className="absolute top-2 left-2 p-1 bg-[#E6AB6B] text-gray-900 rounded hover:bg-[#d4995a] transition text-xs font-bold z-10"
              title={isVertical ? 'Rotate to horizontal' : 'Rotate to vertical'}
            >
              {isVertical ? '↔' : '↕'}
            </button>
          )}

          {/* Top margin for drag handle */}
          <div className="h-8 shrink-0" />
        </>
      )}

      {/* Widget content - scrollable if needed */}
      <div className={`overflow-y-auto ${editMode && !isSize2 ? 'opacity-50' : ''}`}>
        <Component />
      </div>
    </div>
  );
}
