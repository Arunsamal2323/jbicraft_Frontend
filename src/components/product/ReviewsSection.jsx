import { useState } from 'react'
import { BadgeCheck, ImagePlus, MessageSquareText, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { createReview, getMyReviews, getReviewSummary, getReviews, voteReview } from '../../api/reviews'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useAsync } from '../../hooks/useAsync'
import { useForm } from '../../hooks/useForm'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { formatDate, formatRating, pluralize, toNumber } from '../../utils/format'
import { rules } from '../../utils/validators'
import Button from '../common/Button'
import Modal from '../common/Modal'
import Pagination from '../common/Pagination'
import { StarInput, Stars } from '../common/Rating'
import { EmptyState, ErrorState, InlineAlert, Skeleton } from '../common/States'
import { TextArea, TextField } from '../forms/Fields'

const SORTS = [
  { value: '-helpful_count', label: 'Most helpful' },
  { value: '-created_at', label: 'Newest' },
  { value: '-rating', label: 'Highest rated' },
  { value: 'rating', label: 'Lowest rated' },
]

export default function ReviewsSection({ product }) {
  const { isAuthenticated } = useAuth()
  const requireAuth = useRequireAuth()
  const [page, setPage] = useState(1)
  const [ordering, setOrdering] = useState('-helpful_count')
  const [rating, setRating] = useState('')
  const [writing, setWriting] = useState(false)

  const summary = useAsync(() => getReviewSummary(product.slug), [product.slug])
  const reviews = useAsync(
    () => getReviews(product.slug, { page, page_size: 5, ordering, rating: rating || undefined }),
    [product.slug, page, ordering, rating],
  )
  const mine = useAsync(() => getMyReviews(), [isAuthenticated], { enabled: isAuthenticated })
  const myReview = isAuthenticated ? (mine.data?.results || []).find((r) => String(r.product) === String(product.id)) : null

  const s = summary.data
  const total = s?.rating_count || 0
  const pageCount = reviews.data ? Math.ceil(reviews.data.count / 5) : 0

  const openWrite = () => {
    if (requireAuth('Sign in to write a review.')) setWriting(true)
  }

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-28">
      <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
        <div>
          <h2 id="reviews-heading" className="text-2xl font-semibold">
            Ratings &amp; Reviews
          </h2>
          {summary.loading && !s ? (
            <div className="mt-6 space-y-3">
              <Skeleton className="h-12 w-28" />
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-3 w-full" />
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <div className="flex items-end gap-3">
                <span className="font-serif text-5xl font-semibold text-ink-800">{formatRating(s?.average_rating)}</span>
                <div className="pb-1.5">
                  <Stars value={s?.average_rating} size="h-4 w-4" />
                  <p className="mt-1 text-xs text-stone-500">Based on {pluralize(total, 'review')}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2" aria-label="Rating distribution">
                {['5', '4', '3', '2', '1'].map((star) => {
                  const count = s?.distribution?.[star] || 0
                  const pct = toNumber(s?.distribution_percent?.[star])
                  const active = rating === star
                  return (
                    <li key={star}>
                      <button
                        type="button"
                        disabled={!count}
                        onClick={() => {
                          setRating(active ? '' : star)
                          setPage(1)
                        }}
                        className={`flex w-full items-center gap-3 rounded px-1 py-0.5 text-xs transition-colors disabled:cursor-default ${active ? 'bg-cream-300' : 'hover:bg-cream-200'}`}
                        aria-pressed={active}
                        aria-label={`${star} star: ${count} reviews`}
                      >
                        <span className="w-6 font-semibold text-stone-700">{star}★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200">
                          <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="w-8 text-right tabular-nums text-stone-500">{count}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-6 rounded-xl border border-gold-500/30 bg-cream-100 p-4">
                {myReview ? (
                  <p className="text-sm text-stone-600">
                    You reviewed this product
                    {myReview.status === 'PENDING' && <> — <span className="font-semibold text-amber-700">awaiting moderation</span></>}
                    {myReview.status === 'REJECTED' && <> — <span className="font-semibold text-red-600">not published</span></>}.
                  </p>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-ink-800">Own this piece?</p>
                    <p className="mt-1 text-xs text-stone-500">Share your experience to help other patrons.</p>
                    <Button variant="outline" size="sm" className="mt-3" onClick={openWrite}>
                      <MessageSquareText className="h-4 w-4" /> Write a review
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
            <p className="text-sm text-stone-600">
              {rating ? `Showing ${rating}★ reviews` : `${pluralize(reviews.data?.count || 0, 'review')}`}
              {rating && (
                <button type="button" onClick={() => setRating('')} className="ml-2 text-xs font-semibold text-brand-700 hover:underline">
                  Clear
                </button>
              )}
            </p>
            <label className="flex items-center gap-2 text-xs text-stone-500">
              Sort
              <select
                value={ordering}
                onChange={(e) => {
                  setOrdering(e.target.value)
                  setPage(1)
                }}
                className="h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-xs font-semibold text-stone-700 focus:border-brand-500 focus:outline-none"
              >
                {SORTS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {reviews.error ? (
            <ErrorState compact error={reviews.error} onRetry={reviews.reload} />
          ) : reviews.loading && !reviews.data ? (
            <div className="space-y-6">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))}
            </div>
          ) : !reviews.data?.results?.length ? (
            <EmptyState
              compact
              icon={MessageSquareText}
              title={rating ? 'No reviews with this rating' : 'No reviews yet'}
              description={rating ? 'Try another star filter.' : 'Be the first to share your thoughts on this piece.'}
            />
          ) : (
            <ul className={`divide-y divide-stone-100 transition-opacity ${reviews.loading ? 'opacity-60' : ''}`}>
              {reviews.data.results.map((review) => (
                <ReviewItem key={review.id} review={review} onVoted={(updated) => reviews.setData((d) => ({ ...d, results: d.results.map((r) => (r.id === updated.id ? updated : r)) }))} />
              ))}
            </ul>
          )}
          <Pagination className="mt-6" page={page} pageCount={pageCount} onChange={setPage} />
        </div>
      </div>

      <ReviewModal
        open={writing}
        product={product}
        onClose={() => setWriting(false)}
        onCreated={() => {
          setWriting(false)
          mine.reload()
          summary.reload()
          reviews.reload()
        }}
      />
    </section>
  )
}

function ReviewItem({ review, onVoted }) {
  const toast = useToast()
  const requireAuth = useRequireAuth()
  const [busy, setBusy] = useState(null)

  const vote = async (type) => {
    if (!requireAuth('Sign in to vote on reviews.')) return
    setBusy(type)
    try {
      const { data } = await voteReview(review.id, type)
      onVoted(data)
      toast.success('Thanks for your feedback.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-center gap-2">
        <Stars value={review.rating} />
        {review.title && <h3 className="font-sans text-sm font-bold text-ink-800">{review.title}</h3>}
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
        <span className="font-semibold text-stone-700">{review.user_name}</span>
        {review.is_verified_purchase && (
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <BadgeCheck className="h-3.5 w-3.5" /> Verified purchase
          </span>
        )}
        <span aria-hidden="true">·</span>
        <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>
      </p>
      {review.body && <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-stone-700">{review.body}</p>}
      {review.images?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.images.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-md border border-stone-200">
              <img src={src} alt="Customer upload" loading="lazy" className="h-16 w-16 object-cover" />
            </a>
          ))}
        </div>
      )}
      <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
        <span>Was this helpful?</span>
        <button
          type="button"
          onClick={() => vote('HELPFUL')}
          disabled={Boolean(busy)}
          className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 font-semibold transition-colors hover:border-emerald-400 hover:text-emerald-700 disabled:opacity-50"
          aria-label={`Helpful (${review.helpful_count})`}
        >
          <ThumbsUp className="h-3 w-3" /> {review.helpful_count}
        </button>
        <button
          type="button"
          onClick={() => vote('UNHELPFUL')}
          disabled={Boolean(busy)}
          className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 font-semibold transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
          aria-label={`Not helpful (${review.unhelpful_count})`}
        >
          <ThumbsDown className="h-3 w-3" /> {review.unhelpful_count}
        </button>
      </div>
    </li>
  )
}

const MAX_IMAGES = 5
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

function ReviewModal({ open, onClose, onCreated, product }) {
  const toast = useToast()
  const [images, setImages] = useState([])
  const [imageError, setImageError] = useState(null)
  const form = useForm({ rating: 0, title: '', body: '' }, {
    rating: [(v) => (v >= 1 ? null : 'Please select a rating.')],
    title: [rules.maxLength(150, 'Title')],
    body: [rules.maxLength(5000, 'Review')],
  })

  const addImages = (fileList) => {
    setImageError(null)
    const files = [...fileList]
    const invalid = files.find((f) => !ACCEPTED.includes(f.type) || f.size > MAX_IMAGE_BYTES)
    if (invalid) {
      setImageError('Images must be JPG, PNG or WEBP and at most 5 MB each.')
      return
    }
    setImages((list) => [...list, ...files].slice(0, MAX_IMAGES))
  }

  const submit = form.handleSubmit(async (values) => {
    const { message } = await createReview({ productId: product.id, ...values, images })
    toast.success(message || 'Thanks for your review!')
    form.reset()
    setImages([])
    onCreated()
  })

  return (
    <Modal open={open} onClose={onClose} title="Write a review" description={product.name} size="md">
      <form onSubmit={submit} noValidate className="space-y-4">
        {form.formError && <InlineAlert>{form.formError}</InlineAlert>}
        <div>
          <p id="review-rating-label" className="mb-1.5 text-xs font-semibold tracking-wide text-stone-700">
            Your rating <span className="text-brand-600">*</span>
          </p>
          <StarInput id="review-rating-label" value={form.values.rating} onChange={(v) => form.setField('rating', v)} invalid={Boolean(form.errors.rating)} />
          {form.errors.rating && <p className="mt-1.5 text-xs font-medium text-red-600">{form.errors.rating}</p>}
        </div>
        <TextField label="Headline" placeholder="Sum up your experience" maxLength={150} {...form.bind('title')} />
        <TextArea label="Review" placeholder="What did you like? How is the craftsmanship?" rows={5} maxLength={5000} {...form.bind('body')} />
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-stone-700">Photos (optional, up to {MAX_IMAGES})</p>
          <div className="flex flex-wrap gap-2">
            {images.map((file, i) => (
              <div key={`${file.name}-${i}`} className="relative">
                <img src={URL.createObjectURL(file)} alt="" className="h-16 w-16 rounded-md border border-stone-200 object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((list) => list.filter((_, idx) => idx !== i))}
                  className="absolute -right-1.5 -top-1.5 rounded-full bg-ink-900 p-0.5 text-white"
                  aria-label="Remove photo"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {images.length < MAX_IMAGES && (
              <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-stone-300 text-stone-500 transition-colors hover:border-brand-500 hover:text-brand-600">
                <ImagePlus className="h-4 w-4" />
                <span className="text-[10px] font-semibold">Add</span>
                <input type="file" accept=".jpg,.jpeg,.png,.webp" multiple className="sr-only" onChange={(e) => addImages(e.target.files)} />
              </label>
            )}
          </div>
          {imageError && <p className="mt-1.5 text-xs font-medium text-red-600">{imageError}</p>}
        </div>
        <p className="text-xs text-stone-500">Reviews may be checked by our team before they appear publicly.</p>
        <div className="flex justify-end gap-3">
          <Button variant="soft" onClick={onClose} disabled={form.submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={form.submitting}>
            Submit review
          </Button>
        </div>
      </form>
    </Modal>
  )
}
