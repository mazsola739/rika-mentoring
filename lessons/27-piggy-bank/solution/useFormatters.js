import { useMemo } from 'react'
import { useLang } from '@shared/i18n.js'
import { makeFormatters } from './money.js'

// Number and date formatters for the current language, rebuilt only when the language changes.
const useFormatters = () => {
  const lang = useLang()
  return useMemo(() => makeFormatters(lang), [lang])
}

export default useFormatters
