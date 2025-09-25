import { Suspense } from 'react'
import Loader from '@/components/Loader'
import OrganizationsList from './AllOrganizations'

export default function OrganizationsListPage() {
  return (
    <Suspense fallback={<Loader />}>
      <OrganizationsList />
    </Suspense>
  )
}
