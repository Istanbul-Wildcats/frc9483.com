import { readFile } from 'fs/promises'
import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'

import { capSize, exceedsMaxSide, processImage, processingModes, type ProcessingMode } from '@/lib/image-processing'

type UploadedFile = NonNullable<PayloadRequest['file']>

/**
 * The whole uploaded file. With Blob client uploads the browser sends the file straight to storage
 * and the server gets only its first 1 MB (or a temp file), so the rest is read back from storage.
 */
async function readWholeUpload(file: UploadedFile, req: PayloadRequest): Promise<Buffer> {
  if (file.tempFilePath) return readFile(file.tempFilePath)
  if (!file.clientUploadContext || file.data.length >= file.size) return file.data
  for (const handler of req.payload.collections.media.config.upload.handlers ?? []) {
    const res = await handler(req, {
      doc: null as never,
      params: { clientUploadContext: file.clientUploadContext, collection: 'media', filename: file.name },
    })
    if (res?.status === 200) return Buffer.from(await res.arrayBuffer())
  }
  throw new APIError('Yüklenen dosya depodan okunamadı, tekrar dene.', 502)
}

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  hooks: {
    // Runs on the uploaded file before it is stored: converts it according to the "Otomatik dönüştürme" choice,
    // then downscales anything larger than 2400px on its longest side. Files that need neither are left alone,
    // so ordinary uploads are not read back or re-encoded.
    beforeOperation: [
      async ({ args, operation, req }) => {
        const file = req.file
        if ((operation !== 'create' && operation !== 'update') || !file) return args
        const choice = (args as { data?: { processing?: string } }).data?.processing as ProcessingMode | undefined
        const mode = choice && processingModes.includes(choice) ? choice : undefined
        const t0 = Date.now()
        const step = (msg: string) => req.payload.logger.info(`media upload ${file.name}: ${msg} (+${Date.now() - t0} ms)`)
        step(`start, ${file.data.length}/${file.size} bytes, temp=${Boolean(file.tempFilePath)}, client=${Boolean(file.clientUploadContext)}`)
        const tooLarge = await exceedsMaxSide(file.tempFilePath ?? file.data, file.mimetype)
        step(`tooLarge=${tooLarge} mode=${mode ?? 'none'}`)
        if (!mode && !tooLarge) return args

        let data = await readWholeUpload(file, req)
        step(`read ${data.length} bytes`)
        let { name, mimetype } = file
        if (mode) {
          data = await processImage[mode](data)
          mimetype = 'image/png'
          name = name.replace(/\.[^.]+$/, '') + '.png'
        }
        const capped = await capSize(data, mimetype)
        if (capped) data = capped
        step(`processed -> ${data.length} bytes`)
        // A plain file (no client-upload reference) makes Payload store these bytes, not the browser's original.
        req.file = { name, data, mimetype, size: data.length }
        return args
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'processing',
      type: 'select',
      virtual: true,
      defaultValue: 'none',
      label: 'Otomatik dönüştürme',
      options: [
        { label: 'Yok (olduğu gibi yükle)', value: 'none' },
        { label: 'PNG’ye çevir', value: 'png' },
        { label: 'Logo: siyah zemini şeffaf yap, beyaza boya (site renkleri)', value: 'logo' },
      ],
      admin: {
        description: 'Sadece dosya yüklerken uygulanır. Logo seçeneği siyah zeminli beyaz logoyu şeffaf, beyaz bir PNG’ye çevirir. Siyah robot fotoğrafları için kullanma: robotun siyah kısımlarını da siler.',
      },
    },
  ],
  upload: true,
}
