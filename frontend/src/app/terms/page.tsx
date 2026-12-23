import type { Metadata } from 'next'
import { LegalPage } from '../pages/legal/LegalPage'
import { termsDocument } from '../pages/legal/legalDocuments'

export const metadata: Metadata = {
  title: '이용약관',
  description: termsDocument.description,
}

export default function Page() {
  return <LegalPage document={termsDocument} />
}
