import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { parseCsvContent, parseDate } from '@/lib/csv-parser'
import { encryptCoupon } from '@/lib/encryption'
import { ImportResult, ImportError, CsvRow } from '@/types'

export const dynamic = 'force-dynamic'

const importSchema = z.object({
  batchId: z.number(),
  content: z.string(),
})

// POST /api/import/csv - Import coupons from CSV
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()

    const body = await request.json()

    // Validate input
    const result = importSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { batchId, content } = result.data

    // Check if batch exists
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
    })

    if (!batch) {
      return NextResponse.json(
        { success: false, error: 'Batch not found' },
        { status: 404 }
      )
    }

    // Parse CSV
    const { rows, errors: parseErrors } = parseCsvContent(content)

    if (parseErrors.length > 0 && rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'CSV parsing failed',
        data: {
          totalRows: 0,
          inserted: 0,
          skipped: 0,
          invalidDates: parseErrors.filter((e) => e.reason.includes('date')).length,
          errors: parseErrors,
        } as ImportResult,
      })
    }

    // Get existing coupon codes for this batch (for deduplication)
    const existingCoupons = await prisma.coupon.findMany({
      where: { batch_id: batchId },
      select: { coupon_code: true },
    })
    const existingCodes = new Set(existingCoupons.map((c) => c.coupon_code))

    // Get existing students for this batch
    const existingStudents = await prisma.student.findMany({
      where: { batch_id: batchId },
      select: { id: true, name: true },
    })
    const studentMap = new Map(existingStudents.map((s) => [s.name.toLowerCase(), s.id]))

    const importResult: ImportResult = {
      totalRows: rows.length,
      inserted: 0,
      skipped: 0,
      invalidDates: 0,
      errors: [...parseErrors],
    }

    // Process each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const rowNum = i + 2 // +2 because header is row 1

      try {
        // Check for duplicate coupon code
        const encryptedCode = await encryptCoupon(row.coupon)
        if (existingCodes.has(encryptedCode)) {
          importResult.skipped++
          importResult.errors.push({
            row: rowNum,
            data: row,
            reason: `Duplicate coupon code: ${row.coupon}`,
          })
          continue
        }

        // Get or create student
        let studentId = studentMap.get(row.name.toLowerCase())
        const paidFees = Number(row.paid_fees || 0)
        const balanceFees = Number(row.balance_fees || 0)

        if (!studentId) {
          // Create new student
          const newStudent = await prisma.student.create({
            data: {
              batch_id: batchId,
              name: row.name,
              paid_fees: paidFees,
              balance_fees: balanceFees,
            },
          })
          studentId = newStudent.id
          studentMap.set(row.name.toLowerCase(), studentId)
        } else {
          await prisma.student.update({
            where: { id: studentId },
            data: {
              paid_fees: paidFees,
              balance_fees: balanceFees,
            },
          })
        }

        // Parse expiry date
        const expiryDate = parseDate(row.expiry_date)
        if (!expiryDate) {
          importResult.invalidDates++
          importResult.errors.push({
            row: rowNum,
            data: row,
            reason: `Invalid date format: ${row.expiry_date}`,
          })
          continue
        }

        // Create coupon
        await prisma.coupon.create({
          data: {
            batch_id: batchId,
            student_id: studentId,
            course_name: row.course_name,
            coupon_code: encryptedCode,
            expiry_date: expiryDate,
            status: 'UNUSED',
          },
        })

        importResult.inserted++
        existingCodes.add(encryptedCode) // Add to set to catch duplicates within the same import
      } catch (error) {
        importResult.errors.push({
          row: rowNum,
          data: row,
          reason: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    // Log the import
    await logAction(session.id, 'IMPORT_CSV', 'BATCH', batchId, {
      totalRows: importResult.totalRows,
      inserted: importResult.inserted,
      skipped: importResult.skipped,
      errors: importResult.errors.length,
    })

    return NextResponse.json({
      success: true,
      data: importResult,
      message: `Import completed: ${importResult.inserted} inserted, ${importResult.skipped} skipped, ${importResult.errors.length} errors`,
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    console.error('CSV import error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
