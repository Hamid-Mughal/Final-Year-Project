import React, { Suspense } from 'react'
import Jobs from './AllJobs'
import Loader from '@/components/Loader'

export default function JobsListPage() {
  return (
    <Suspense fallback={<Loader />}>
      <Jobs />
    </Suspense>
  )
}
