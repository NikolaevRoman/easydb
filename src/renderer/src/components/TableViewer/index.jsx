
import React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useTables, useDatabases } from '../../store';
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
  // 4. Define your columns
  //store 
  const tableData = useTables((state) => state.tableData);
  const setData = useTables((state) => state.setTableData);
  const currentDatabase = useDatabases(state => state.currentDatabase)
  const currentTable = useTables(state => state.currentTable)

  const columnHelper = createColumnHelper()

  const columns = Object.keys(tableData[0] ?? {}).filter(item => item !== "ctid").map(item => {
    return columnHelper.accessor(item, {
      header: item,
      // cell: (info) => {
      //   const value = info.getValue();
      //   if (typeof value === "boolean") {
      //     return value ? "true" : "false";
      //   } else if (typeof value === "object") {
      //     return JSON.stringify(value);
      //   } else {
      //     return value;
      //   }
      // },
    })
  })

//   [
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
  // 5. Create the table instance
  const table = useReactTable({
    data:tableData,
    columns,
    defaultColumn,
    getCoreRowModel: getCoreRowModel(),
     meta: {
      updateData: (rowIndex, columnId, value) => {
        // Skip page index reset until after next rerender
         // skipAutoResetPageIndex()
         const newData = tableData.map((row, index) => {
            if (index === rowIndex) {
              return {
                ...tableData[rowIndex],
                [columnId]: value,
              }
            }
            return row
          })
         setData(newData);
         console.log(tableData[rowIndex])
         console.log("Updating info", rowIndex, columnId, value);
         window.api.updateTableData(currentDatabase, currentTable, {ctid: tableData[rowIndex].ctid, column: columnId, value: value})
      },
    },
  })
  // 6. Render markup from the table instance APIs
  return  (!Array.isArray(tableData) || tableData.length === 0) ? (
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
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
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
  )
}