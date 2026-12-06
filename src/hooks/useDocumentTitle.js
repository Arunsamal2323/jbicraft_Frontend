import { useEffect } from 'react'
import { STORE_NAME } from '../utils/constants'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${STORE_NAME}` : `${STORE_NAME} | Handcrafted Treasures from Master Artisans`
  }, [title])
}
