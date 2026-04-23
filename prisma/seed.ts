import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { CURATED_RACE_PROJECTS, RACE_DOMAINS } from '../src/lib/curated-projects'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')
  
  const existingSampleBatch = await prisma.batch.findUnique({
    where: { name: 'BA15' },
  })

  const sampleBatch = existingSampleBatch
    ? existingSampleBatch
    : await prisma.batch.create({
        data: {
          name: 'BA15',
          description: 'Sample batch for testing',
        },
      })

  if (!existingSampleBatch) {
    console.log('✅ Created sample batch: BA15')
  }

  const adminPasswordHash = await bcrypt.hash('admin123', 12)
  const studentPasswordHash = await bcrypt.hash('student123', 12)

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      role: 'ADMIN',
    },
    create: {
      username: 'admin',
      password_hash: adminPasswordHash,
      role: 'ADMIN',
    },
  })

  const student = await prisma.user.upsert({
    where: { username: 'student1' },
    update: {
      role: 'STUDENT',
      batch_id: sampleBatch.id,
    },
    create: {
      username: 'student1',
      password_hash: studentPasswordHash,
      role: 'STUDENT',
      batch_id: sampleBatch.id,
    },
  })

  console.log('✅ Default accounts ensured:')
  console.log('   Admin   -> username: admin, password: admin123')
  console.log('   Student -> username: student1, password: student123')
  console.log('⚠️  IMPORTANT: Change default passwords after first login!')

  for (const domain of RACE_DOMAINS) {
    for (const project of CURATED_RACE_PROJECTS[domain]) {
      await prisma.curatedRaceProject.upsert({
        where: {
          domain_title: {
            domain,
            title: project.title,
          },
        },
        update: {
          abstract: project.abstract,
          tags_json: JSON.stringify(project.tags),
          keywords_json: JSON.stringify(project.keywords),
          is_active: true,
        },
        create: {
          domain,
          title: project.title,
          abstract: project.abstract,
          tags_json: JSON.stringify(project.tags),
          keywords_json: JSON.stringify(project.keywords),
          is_active: true,
        },
      })
    }
  }

  console.log('✅ Curated explore projects ensured')
  
  // Create a sample batch for testing
  // Create audit log entry
  await prisma.auditLog.create({
    data: {
      user_id: admin.id,
      action: 'SEED',
      entity_type: 'DATABASE',
      metadata_json: JSON.stringify({ 
        message: 'Initial database seed completed',
        created_admin: admin.id,
        created_student: student.id,
        created_batch: sampleBatch.id
      })
    }
  })
  
  console.log('✅ Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
