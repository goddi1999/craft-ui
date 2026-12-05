type Cell = { row: number; column: number; value: number }

/** Every cell with its position, row by row. */
export function toCells(values: number[][]): Cell[] {
  return values.flatMap((row, rowIndex) =>
    row.map((value, column) => ({ row: rowIndex, column, value })),
  )
}

/** Index of the largest number; the first one on a tie. */
export function indexOfMax(numbers: number[]) {
  return numbers.reduce((best, value, index) => (value > numbers[best] ? index : best), 0)
}

export const sum = (numbers: number[]) => numbers.reduce((total, value) => total + value, 0)
