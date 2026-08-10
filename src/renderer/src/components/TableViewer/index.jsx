import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useTables } from '../../store';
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

export function TableViewer() {
  // 4. Define your columns
  //store 
  const tableData = useTables((state) => state.tableData);

  const columnHelper = createColumnHelper()

  const columns = Object.keys(tableData[0] ?? {} ).map(item => {
    return columnHelper.accessor(item, {
      header: item,
      cell: (info) => {
        const value = info.getValue();
        if (typeof value === "boolean") {
          return value ? "true" : "false";
        } else if (typeof value === "object") {
          return JSON.stringify(value);
        } else {
          return value;
        }
      },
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
    getCoreRowModel: getCoreRowModel(),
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