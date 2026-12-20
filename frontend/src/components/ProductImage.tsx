import clsx from 'clsx'
import { ImageOff } from 'lucide-react'
import { useState } from 'react'

interface ProductImageProps {
  src: string | null
  alt: string
  className?: string
}

export function ProductImage({ src, alt, className }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = src !== null && failedSrc === src

  if (!src || failed) {
    return (
      <div
        className={clsx(
          'flex items-center justify-center bg-paper-dark text-moss/35',
          className,
        )}
      >
        <ImageOff className="size-10" aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={clsx('object-cover', className)}
    />
  )
}
