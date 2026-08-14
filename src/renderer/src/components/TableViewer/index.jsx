
import React, {useState} from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
} from '@tanstack/react-table'
import { useTables, useDatabases } from '../../store';
import { refreshTable } from './Functions';
// import type { ColumnDef } from '@tanstack/react-table'

// // 1. Define the shape of your data
// type Person = {
//   firstName: string
//   lastName: string
//   age: number
// }

// // 2. Give your data a stable reference (module scope, useState, useQuery, etc.)
// const data: Array<Person> = [
//   { firstName: 'tanner', lastName: 'linsley', age: 24 },
//   { firstName: 'tandy', lastName: 'miller', age: 40 },
//   { firstName: 'joe', lastName: 'dirte', age: 45 },
// ]

// 3. New in v9: declare which features this table uses (none yet)

// 4. Define your columns
// const columns: Array<ColumnDef<typeof features, Person>> = [
//   {
//     accessorKey: 'firstName', // accessorKey shorthand
//     header: 'First Name',
//     cell: (info) => info.getValue(),
//   },
//   {
//     accessorFn: (row) => row.lastName, // accessorFn alternative with a custom id
//     id: 'lastName',
//     header: () => <span>Last Name</span>,
//     cell: (info) => <i>{info.getValue<string>()}</i>,
//   },
//   {
//     accessorKey: 'age',
//     header: () => 'Age',
//   },
// ]

const defaultColumn  = {
  cell: ({ getValue, row: { index }, column: { id }, table }) => {
    const initialValue = getValue()
    // We need to keep and update the state of the cell normally
    const [value, setValue] = React.useState(initialValue)

    // When the input is blurred, we'll call our table meta's updateData function
    const onBlur = () => {
      table.options.meta?.updateData(index, id, value)
    }

    // If the initialValue is changed external, sync it up with our state
    React.useEffect(() => {
      setValue(initialValue)
    }, [initialValue])

    return (
      <input
        style={{backgroundColor: "transparent", color: "white"}}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onBlur}
      />
    )
  },
}

export function TableViewer() {
  //store 
  const tableData = useTables((state) => state.tableData);
  const setData = useTables((state) => state.setTableData);
  const currentDatabase = useDatabases(state => state.currentDatabase);
  const currentTable = useTables(state => state.currentTable);
  const filterString = useTables(state => state.filterString);

  //states
  const [columnFilters, setColumnFilters] = useState([])

  const columnHelper = createColumnHelper()

  const columns = Object.keys(tableData[0] ?? {}).filter(item => item !== "ctid").map(item => {
    return columnHelper.accessor(item, {
      header: item,
    })
  })

  const table = useReactTable({
    data:tableData,
    columns,
    defaultColumn,
    getCoreRowModel: getCoreRowModel(),
     meta: {
      updateData: async (rowIndex, columnId, value) => {
        // Skip page index reset until after next rerender
         // skipAutoResetPageIndex()
        //  const newData = tableData.map((row, index) => {
        //     if (index === rowIndex) {
        //       return {
        //         ...tableData[rowIndex],
        //         [columnId]: value,
        //       }
        //     }
        //     return row
        //   })
        //  setData(newData);
         console.log(tableData[rowIndex][columnId] === value)
         if (tableData[rowIndex][columnId] === value) {
           console.log("Updating drop")
           return
         }
          console.log("Updating info", rowIndex, columnId, value);
          await window.api.updateTableData(currentDatabase, currentTable, {ctid: tableData[rowIndex].ctid, column: columnId, value: value})
          const newTableData = await refreshTable(currentDatabase, currentTable);
          setData(newTableData);
       },
    },
    filterFns: {},
    state: {
      columnFilters,
    },
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(), //client side filtering
  })
  // 6. Render markup from the table instance APIs
  return <div className="table-viewer">
    {(!Array.isArray(tableData) || tableData.length === 0) ? (
    <div>No data available</div>
  ) : (
     <table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : <>
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                      </div>
                      {header.column.getCanFilter() ? (
                        <div>
                          <Filter column={header.column} />
                        </div>
                      ) : null}
                    </>}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          {table.getFooterGroups().map((footerGroup) => (
            <tr key={footerGroup.id}>
              {footerGroup.headers.map((header) => (
                <th key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.footer,
                        header.getContext(),
                      )}
                </th>
              ))}
            </tr>
          ))}
        </tfoot>
      </table>
  )}
  </div>
}

function Filter({ column }) {
  const columnFilterValue = column.getFilterValue()
  const { filterVariant } = column.columnDef.meta ?? {}

  return filterVariant === 'range' ? (
    <div>
      <div className="flex space-x-2">
        {/* See faceted column filters example for min max values functionality */}
        <DebouncedInput
          type="number"
          value={(columnFilterValue)?.[0] ?? ''}
          onChange={(value) =>
            column.setFilterValue((old) => [value, old?.[1]])
          }
          placeholder={`Min`}
          className="w-24 border shadow rounded"
        />
        <DebouncedInput
          type="number"
          value={(columnFilterValue)?.[1] ?? ''}
          onChange={(value) =>
            column.setFilterValue((old) => [old?.[0], value])
          }
          placeholder={`Max`}
          className="w-24 border shadow rounded"
        />
      </div>
      <div className="h-1" />
    </div>
  ) : filterVariant === 'select' ? (
    <select
      onChange={(e) => column.setFilterValue(e.target.value)}
      value={columnFilterValue?.toString()}
    >
      {/* See faceted column filters example for dynamic select options */}
      <option value="">All</option>
      <option value="complicated">complicated</option>
      <option value="relationship">relationship</option>
      <option value="single">single</option>
    </select>
  ) : (
    <DebouncedInput
      className="w-36 border shadow rounded"
      onChange={(value) => column.setFilterValue(value)}
      placeholder={`Search...`}
      type="text"
      value={(columnFilterValue ?? '')}
    />
    // See faceted column filters example for datalist search suggestions
  )
}

// A typical debounced input react component
function DebouncedInput({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}) {
  const [value, setValue] = React.useState(initialValue)

  React.useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value])

  return (
    <input
      {...props}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  )
}