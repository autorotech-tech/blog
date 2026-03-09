import { getSharedHeaderFragment } from '@/lib/integration/sharedHeader'

type SharedHeaderProps = {
  locale: string
  blogPath: string
}

export async function SharedHeader({ locale, blogPath }: SharedHeaderProps) {
  const fragment = await getSharedHeaderFragment({ locale, blogPath })

  return (
    <div
      aria-label="Shared site header"
      dangerouslySetInnerHTML={{ __html: fragment }}
    />
  )
}

