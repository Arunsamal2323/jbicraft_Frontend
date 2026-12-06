import { useState } from 'react'
import { MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { createAddress, deleteAddress, getAddresses, setDefaultAddress, updateAddress } from '../api/addresses'
import Button from '../components/common/Button'
import Modal, { ConfirmDialog } from '../components/common/Modal'
import { EmptyState, ErrorState, Skeleton } from '../components/common/States'
import AddressCard from '../components/checkout/AddressCard'
import AddressForm from '../components/forms/AddressForm'
import { AccountHeader } from '../components/layout/AccountLayout'
import { useToast } from '../context/ToastContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function Addresses() {
  useDocumentTitle('Saved addresses')
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => getAddresses(), [])
  const [editing, setEditing] = useState(null) // null | 'new' | address
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(null)
  const addresses = Array.isArray(data) ? data : []

  const save = async (payload) => {
    const { message } = editing === 'new' ? await createAddress(payload) : await updateAddress(editing.id, payload)
    toast.success(message || 'Address saved.')
    setEditing(null)
    reload()
  }

  const makeDefault = async (address) => {
    setBusy(address.id)
    try {
      await setDefaultAddress(address.id)
      toast.success('Default address updated.')
      reload()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(null)
    }
  }

  const confirmDelete = async () => {
    setBusy(deleting.id)
    try {
      await deleteAddress(deleting.id)
      toast.success('Address deleted.')
      setDeleting(null)
      reload()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <AccountHeader
        title="Saved addresses"
        description="Manage where your handcrafted treasures are delivered."
        action={
          addresses.length > 0 && (
            <Button onClick={() => setEditing('new')}>
              <Plus className="h-4 w-4" /> Add address
            </Button>
          )
        }
      />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="card space-y-2 p-5">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : !addresses.length ? (
        <div className="card">
          <EmptyState
            icon={MapPin}
            title="No saved addresses"
            description="Add a delivery address to check out faster."
            action={
              <Button onClick={() => setEditing('new')}>
                <Plus className="h-4 w-4" /> Add your first address
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className={`card flex flex-col p-5 ${address.is_default ? 'ring-2 ring-indigo-deep/30' : ''}`}>
              <AddressCard
                address={address}
                badge={address.is_default && <span className="rounded bg-indigo-deep px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Default</span>}
              />
              <div className="mt-5 flex flex-wrap gap-2 border-t border-stone-100 pt-4">
                <Button size="sm" variant="soft" onClick={() => setEditing(address)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                {!address.is_default && (
                  <Button size="sm" variant="soft" onClick={() => makeDefault(address)} loading={busy === address.id}>
                    <Star className="h-3.5 w-3.5" /> Set as default
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="ml-auto text-red-600 hover:bg-red-50" onClick={() => setDeleting(address)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add a new address' : 'Edit address'} size="lg">
        {editing && (
          <AddressForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? { is_default: !addresses.length } : editing}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={busy === deleting?.id}
        title="Delete this address?"
        description="This address will be removed from your account. Past orders keep their own copy of the delivery address."
        confirmLabel="Delete address"
      />
    </div>
  )
}
