import { prisma } from '@/lib/prisma'
import { FILE_TYPE } from '@/lib/material-file'

/** Where each material opens: our download address for a file, the teacher's own link otherwise. */
export async function materialLinks(rows: { id: string; materialType: string }[]) {
  const linked = await prisma.learningMaterial.findMany({
    where: { id: { in: rows.filter(r => r.materialType !== FILE_TYPE).map(r => r.id) }, externalUrl: { startsWith: 'http' } },
    select: { id: true, externalUrl: true },
  })
  const links = new Map(linked.flatMap(r => r.externalUrl && /^https?:\/\//i.test(r.externalUrl) ? [[r.id, r.externalUrl] as const] : []))
  for (const r of rows) if (r.materialType === FILE_TYPE) links.set(r.id, `/api/materials/${r.id}`)
  return links
}
