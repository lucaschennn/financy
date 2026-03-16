'use client';

const AVAILABLE_WIDGETS = [
  { type: 'net_worth', name: 'Net Worth', description: 'Total assets minus liabilities', size: '2x1' },
  { type: 'balances', name: 'Balances', description: 'All account balances', size: '1x1' },
  { type: 'recent_transactions', name: 'Recent Transactions', description: 'Latest transactions', size: '1x1' },
  { type: 'spending_by_category', name: 'Spending by Category', description: 'Where your money goes', size: '2x1' },
  { type: 'cash_flow', name: 'Cash Flow', description: 'Income vs. expenses', size: '1x1' },
];

export default function WidgetCatalog({ onAdd, onClose, existingTypes }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-md w-full mx-4">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Widget</h3>
        <button
          onClick={onClose}
          className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        >
          ✕
        </button>
      </div>

      <div className="p-6 space-y-2 max-h-[60vh] overflow-y-auto">
        {AVAILABLE_WIDGETS.map((widget) => {
          const isAdded = existingTypes.includes(widget.type);
          return (
            <button
              key={widget.type}
              onClick={() => {
                if (!isAdded) {
                  onAdd(widget.type);
                }
              }}
              disabled={isAdded}
              className={`w-full text-left p-4 rounded-lg border transition ${
                isAdded
                  ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-[#2B85B1] dark:hover:border-[#4ca5d9] hover:bg-[#D5DFF1]/5'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">{widget.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{widget.description}</p>
                </div>
                <div className="text-xs font-semibold text-[#2B85B1] dark:text-[#4ca5d9] ml-2 whitespace-nowrap">
                  {widget.size}
                </div>
              </div>
              {isAdded && <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">Already added</div>}
            </button>
          );
        })}
      </div>

      <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}
