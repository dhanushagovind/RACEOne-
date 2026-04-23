import { parse } from 'csv-parse/sync'
import { isValid, parseISO, format } from 'date-fns'
import { CsvRow, ImportResult, ImportError } from '@/types'

/**
 * Expected CSV columns
 */
const REQUIRED_COLUMNS = ['name', 'course_name', 'coupon', 'expiry_date', 'paid_fees', 'balance_fees']

function parseFeeValue(value: string): number | null {
  if (!value || value.trim() === '') {
    return 0
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    return null
  }

  return parsed
}

/**
 * Validate CSV headers
 */
export function validateHeaders(headers: string[]): { valid: boolean; error?: string } {
  const normalizedHeaders = headers.map(h => h.toLowerCase().trim().replace(/\s+/g, '_'))
  
  const missingColumns = REQUIRED_COLUMNS.filter(col => 
    !normalizedHeaders.includes(col)
  )
  
  if (missingColumns.length > 0) {
    return {
      valid: false,
      error: `Missing required columns: ${missingColumns.join(', ')}`
    }
  }
  
  return { valid: true }
}

/**
 * Parse date string in various formats
 * Returns Date object or null if invalid
 */
export function parseDate(dateString: string): Date | null {
  if (!dateString || dateString.trim() === '') {
    return null
  }
  
  const trimmed = dateString.trim()
  
  // Try ISO format first (YYYY-MM-DD)
  let parsed = parseISO(trimmed)
  if (isValid(parsed)) {
    return parsed
  }
  
  // Try common formats
  const formats = [
    'dd/MM/yyyy',
    'MM/dd/yyyy',
    'dd-MM-yyyy',
    'MM-dd-yyyy',
    'yyyy/MM/dd',
    'dd.MM.yyyy',
    'MM.dd.yyyy',
    'yyyy.MM.dd',
  ]
  
  for (const fmt of formats) {
    try {
      // Use a simple date parsing approach
      const parts = trimmed.split(/[\/\-\.]/)
      if (parts.length === 3) {
        let year = parseInt(parts[0])
        let month = parseInt(parts[1])
        let day = parseInt(parts[2])
        
        // If year is 2 digits, assume 20xx
        if (year < 100) {
          year += 2000
        }
        
        // If first part > 31, assume it's year
        if (parts[0].length === 4 || parseInt(parts[0]) > 31) {
          year = parseInt(parts[0])
          month = parseInt(parts[1])
          day = parseInt(parts[2])
        } else if (parseInt(parts[2]) > 31) {
          day = parseInt(parts[0])
          month = parseInt(parts[1])
          year = parseInt(parts[2])
        }
        
        const date = new Date(year, month - 1, day)
        if (isValid(date) && date.getMonth() === month - 1) {
          return date
        }
      }
    } catch {
      continue
    }
  }
  
  return null
}

/**
 * Parse CSV content and return rows
 */
export function parseCsvContent(content: string): { rows: CsvRow[]; errors: ImportError[] } {
  const rows: CsvRow[] = []
  const errors: ImportError[] = []
  
  try {
    // Detect delimiter (comma or semicolon)
    const firstLine = content.split('\n')[0] || ''
    const delimiter = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ','
    
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      delimiter,
    })
    
    if (records.length === 0) {
      return { rows: [], errors: [{ row: 0, data: {} as CsvRow, reason: 'CSV file is empty' }] }
    }
    
    // Validate headers
    const headers = Object.keys(records[0])
    const headerValidation = validateHeaders(headers)
    
    if (!headerValidation.valid) {
      return { rows: [], errors: [{ row: 0, data: {} as CsvRow, reason: headerValidation.error || 'Invalid headers' }] }
    }
    
    // Normalize headers mapping
    const headerMap: Record<string, string> = {}
    headers.forEach(header => {
      const normalized = header.toLowerCase().trim().replace(/\s+/g, '_')
      if (REQUIRED_COLUMNS.includes(normalized)) {
        headerMap[normalized] = header
      }
    })
    
    // Parse each row
    records.forEach((record: Record<string, string>, index: number) => {
      const rowNum = index + 2 // +2 because header is row 1
      
      const name = record[headerMap['name']]?.trim()
      const courseName = record[headerMap['course_name']]?.trim()
      const coupon = record[headerMap['coupon']]?.trim()
      const expiryDate = record[headerMap['expiry_date']]?.trim()
      const paidFees = record[headerMap['paid_fees']]?.trim() || ''
      const balanceFees = record[headerMap['balance_fees']]?.trim() || ''
      
      // Validate required fields
      if (!name) {
        errors.push({ row: rowNum, data: { name, course_name: courseName, coupon, expiry_date: expiryDate, paid_fees: paidFees, balance_fees: balanceFees } as CsvRow, reason: 'Name is required' })
        return
      }
      
      if (!courseName) {
        errors.push({ row: rowNum, data: { name, course_name: courseName, coupon, expiry_date: expiryDate, paid_fees: paidFees, balance_fees: balanceFees } as CsvRow, reason: 'Course name is required' })
        return
      }
      
      if (!coupon) {
        errors.push({ row: rowNum, data: { name, course_name: courseName, coupon, expiry_date: expiryDate, paid_fees: paidFees, balance_fees: balanceFees } as CsvRow, reason: 'Coupon code is required' })
        return
      }
      
      // Validate date
      const parsedDate = parseDate(expiryDate)
      if (!parsedDate) {
        errors.push({ row: rowNum, data: { name, course_name: courseName, coupon, expiry_date: expiryDate, paid_fees: paidFees, balance_fees: balanceFees } as CsvRow, reason: `Invalid date format: ${expiryDate}` })
        return
      }

      const parsedPaidFees = parseFeeValue(paidFees)
      if (parsedPaidFees === null) {
        errors.push({ row: rowNum, data: { name, course_name: courseName, coupon, expiry_date: expiryDate, paid_fees: paidFees, balance_fees: balanceFees } as CsvRow, reason: `Invalid paid_fees value: ${paidFees}` })
        return
      }

      const parsedBalanceFees = parseFeeValue(balanceFees)
      if (parsedBalanceFees === null) {
        errors.push({ row: rowNum, data: { name, course_name: courseName, coupon, expiry_date: expiryDate, paid_fees: paidFees, balance_fees: balanceFees } as CsvRow, reason: `Invalid balance_fees value: ${balanceFees}` })
        return
      }
      
      rows.push({
        name,
        course_name: courseName,
        coupon,
        expiry_date: format(parsedDate, 'yyyy-MM-dd'),
        paid_fees: String(parsedPaidFees),
        balance_fees: String(parsedBalanceFees),
      })
    })
  } catch (error) {
    errors.push({ row: 0, data: {} as CsvRow, reason: `CSV parsing error: ${error instanceof Error ? error.message : 'Unknown error'}` })
  }
  
  return { rows, errors }
}

/**
 * Format import result for display
 */
export function formatImportResult(result: ImportResult): string {
  const parts = [
    `Total rows: ${result.totalRows}`,
    `Inserted: ${result.inserted}`,
    `Skipped (duplicates): ${result.skipped}`,
    `Invalid dates: ${result.invalidDates}`,
  ]
  
  if (result.errors.length > 0) {
    parts.push(`Errors: ${result.errors.length}`)
  }
  
  return parts.join(' | ')
}
