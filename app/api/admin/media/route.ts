import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'

export const dynamic = 'force-dynamic'
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const uploadedBy = formData.get('uploadedBy') as string | null

    if (!file) {
      return NextResponse.json({ success: false, message: 'Файл не выбран' }, { status: 400 })
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, message: 'Файл слишком большой (макс 10MB)' }, { status: 400 })
    }

    // Validate file type (images only)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ success: false, message: 'Недопустимый формат файла. Разрешены: JPG, PNG, GIF, WEBP' }, { status: 400 })
    }

    // Create upload directory if it doesn't exist
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true })
    }

    // Generate unique filename
    const extension = file.name.split('.').pop() || 'jpg'
    const storageKey = `${randomUUID()}.${extension}`
    const filePath = path.join(UPLOAD_DIR, storageKey)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Save to database
    const mediaFile = await prisma.mediaFile.create({
      data: {
        storageKey,
        originalName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        uploadedBy: uploadedBy || undefined,
        isPublic: true,
      },
    })

    return NextResponse.json({
      success: true,
      file: {
        id: mediaFile.id,
        url: `/uploads/${storageKey}`,
        originalName: mediaFile.originalName,
      },
    })
  } catch (error) {
    console.error('[admin/media POST]', error)
    return NextResponse.json({ success: false, message: 'Ошибка при загрузке файла' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ success: false, message: 'ID файла не указан' }, { status: 400 })
    }

    // Get file info before deleting
    const mediaFile = await prisma.mediaFile.findUnique({
      where: { id },
    })

    if (!mediaFile) {
      return NextResponse.json({ success: false, message: 'Файл не найден' }, { status: 404 })
    }

    // Delete from filesystem
    const filePath = path.join(UPLOAD_DIR, mediaFile.storageKey)
    if (existsSync(filePath)) {
      const { unlink } = await import('fs/promises')
      await unlink(filePath)
    }

    // Delete from database
    await prisma.mediaFile.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[admin/media DELETE]', error)
    return NextResponse.json({ success: false, message: 'Ошибка при удалении файла' }, { status: 500 })
  }
}
