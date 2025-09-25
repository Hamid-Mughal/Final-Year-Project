import { Suspense } from 'react'
import Loader from '@/components/Loader'
import UsersList from './AllUsers'

export default function UsersListPage() {
  return (
    <Suspense fallback={<Loader />}>
      <UsersList />
    </Suspense>
  )
}
