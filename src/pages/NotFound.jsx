import { Compass } from 'lucide-react'
import Button from '../components/common/Button'
import { EmptyState } from '../components/common/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-page py-10">
      <p className="text-center font-serif text-8xl font-semibold text-cream-400">404</p>
      <EmptyState
        compact
        icon={Compass}
        title="This page has wandered off"
        description="The page you're looking for doesn't exist or has moved. Let's get you back to the treasures."
        action={
          <>
            <Button to="/">Go home</Button>
            <Button to="/products" variant="soft">
              Browse the collection
            </Button>
          </>
        }
      />
    </div>
  )
}
