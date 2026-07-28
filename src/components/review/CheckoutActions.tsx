import { useState } from 'react'
import { useBundle } from '../../state/context'
import { useTimedFlag } from '../../hooks/useTimedFlag'
import styles from './CheckoutActions.module.scss'

/** Checkout (placeholder confirmation) + the "Save my system for later" persistence link. */
export function CheckoutActions({ isEmpty }: { isEmpty: boolean }) {
  const { save } = useBundle()
  const [saved, flagSaved] = useTimedFlag()
  const [placed, setPlaced] = useState(false)

  function handleSave() {
    save()
    flagSaved()
  }

  return (
    <>
      <button
        type="button"
        className={styles.checkout}
        onClick={() => setPlaced(true)}
        disabled={isEmpty}
      >
        {placed ? 'Order placed ✓' : 'Checkout'}
      </button>

      <button type="button" className={styles.saveLink} onClick={handleSave}>
        {saved ? 'System saved ✓' : 'Save my system for later'}
      </button>
    </>
  )
}
