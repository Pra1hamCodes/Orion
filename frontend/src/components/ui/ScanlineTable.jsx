export default function ScanlineTable({ columns, rows, onRowClick, className = '' }) {
  return (
    <div className={`overflow-x-auto border border-outline-variant ${className}`}>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-outline-variant bg-surface-container">
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-sm py-2 text-left text-xs text-on-surface-variant uppercase tracking-widest font-medium"
                style={{ width: col.width }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.id ?? i}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-outline-variant transition-colors duration-150
                ${i % 2 === 0 ? 'bg-surface' : 'bg-surface-container-lowest'}
                ${onRowClick ? 'cursor-pointer hover:bg-surface-container' : ''}
              `}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-sm py-2 text-on-surface-variant">
                  {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-sm py-8 text-center text-on-surface-variant text-xs">
                No data
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
