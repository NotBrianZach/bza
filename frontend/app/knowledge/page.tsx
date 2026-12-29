import { Suspense } from 'react'
import KnowledgeMap from '@/components/knowledge/KnowledgeMap'

export const metadata = {
  title: 'My map — aireadalong',
  description: 'The ideas you kept from what you read, where they came from, and how they connect.',
}

export default function KnowledgePage() {
  return <Suspense><KnowledgeMap /></Suspense>
}
