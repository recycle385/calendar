import type { Metadata } from 'next'
import { LegalPage } from '../pages/legal/LegalPage'
import { privacyDocument } from '../pages/legal/legalDocuments'

export const metadata: Metadata = {
  title: '개인정보 처리방침',
  description: privacyDocument.description,
}

export default function Page() {
  return <LegalPage document={privacyDocument} />
}
