import { useState, useMemo } from 'react'
import './App.css'

function App() {
  // Family configuration
  const [familyAMembers, setFamilyAMembers] = useState(4)
  const [familyBMembers, setFamilyBMembers] = useState(3)
  const [familyAName, setFamilyAName] = useState('Family A')
  const [familyBName, setFamilyBName] = useState('Family B')

  // Bill details
  const [totalBill, setTotalBill] = useState('')
  const [billingDays, setBillingDays] = useState(30)

  // Guest management
  const [guests, setGuests] = useState([])
  const [guestCount, setGuestCount] = useState(1)
  const [guestDays, setGuestDays] = useState(1)
  const [guestFamily, setGuestFamily] = useState('A')

  // Results visibility
  const [showResults, setShowResults] = useState(false)

  const addGuest = () => {
    if (guestCount <= 0 || guestDays < 1) return
    const newGuest = {
      id: Date.now(),
      count: parseFloat(guestCount),
      days: parseInt(guestDays),
      family: guestFamily,
    }
    setGuests((prev) => [...prev, newGuest])
    setGuestCount(1)
    setGuestDays(1)
  }

  const removeGuest = (id) => {
    setGuests((prev) => prev.filter((g) => g.id !== id))
    setShowResults(false)
  }

  const results = useMemo(() => {
    if (!totalBill || totalBill <= 0 || !billingDays || billingDays <= 0) return null

    const bill = parseFloat(totalBill)
    const days = parseInt(billingDays)
    const membersA = parseFloat(familyAMembers) || 0
    const membersB = parseFloat(familyBMembers) || 0

    // Calculate total person-days for each family
    // Base person-days = family members × billing days
    let personDaysA = membersA * days
    let personDaysB = membersB * days

    // Add guest person-days to respective families
    guests.forEach((guest) => {
      const guestPersonDays = guest.count * guest.days
      if (guest.family === 'A') {
        personDaysA += guestPersonDays
      } else {
        personDaysB += guestPersonDays
      }
    })

    const totalPersonDays = personDaysA + personDaysB

    if (totalPersonDays === 0) return null

    // Calculate cost per person-day
    const costPerPersonDay = bill / totalPersonDays

    // Calculate shares
    const shareA = costPerPersonDay * personDaysA
    const shareB = costPerPersonDay * personDaysB

    // Guest details per family
    const guestsA = guests.filter((g) => g.family === 'A')
    const guestsB = guests.filter((g) => g.family === 'B')
    const guestPersonDaysA = guestsA.reduce((sum, g) => sum + g.count * g.days, 0)
    const guestPersonDaysB = guestsB.reduce((sum, g) => sum + g.count * g.days, 0)

    return {
      costPerPersonDay,
      totalPersonDays,
      familyA: {
        share: shareA,
        basePersonDays: membersA * days,
        guestPersonDays: guestPersonDaysA,
        totalPersonDays: personDaysA,
        percentage: ((personDaysA / totalPersonDays) * 100).toFixed(1),
      },
      familyB: {
        share: shareB,
        basePersonDays: membersB * days,
        guestPersonDays: guestPersonDaysB,
        totalPersonDays: personDaysB,
        percentage: ((personDaysB / totalPersonDays) * 100).toFixed(1),
      },
    }
  }, [totalBill, billingDays, familyAMembers, familyBMembers, guests])

  const handleCalculate = () => {
    if (results) {
      setShowResults(true)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header__icon">💧</div>
        <h1 className="header__title">WaterSplit</h1>
        <p className="header__subtitle">
          Split your shared water bill fairly — accounting for family size, guests, and duration.
        </p>
      </header>

      {/* Family Configuration */}
      <section className="card card--delay-1" id="family-config">
        <div className="card__header">
          <div className="card__icon card__icon--blue">👨‍👩‍👧‍👦</div>
          <div>
            <h2 className="card__title">Families</h2>
            <p className="card__description">Set the name and default member count for each family</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="familyAName">Family 1 Name</label>
            <input
              id="familyAName"
              className="form-input"
              type="text"
              value={familyAName}
              onChange={(e) => { setFamilyAName(e.target.value); setShowResults(false) }}
              placeholder="e.g., Sharma"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="familyBName">Family 2 Name</label>
            <input
              id="familyBName"
              className="form-input"
              type="text"
              value={familyBName}
              onChange={(e) => { setFamilyBName(e.target.value); setShowResults(false) }}
              placeholder="e.g., Gupta"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="familyAMembers">Family 1 Members</label>
            <input
              id="familyAMembers"
              className="form-input"
              type="number"
              min="0.5"
              step="0.5"
              value={familyAMembers}
              onChange={(e) => { setFamilyAMembers(e.target.value); setShowResults(false) }}
              placeholder="Members"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="familyBMembers">Family 2 Members</label>
            <input
              id="familyBMembers"
              className="form-input"
              type="number"
              min="0.5"
              step="0.5"
              value={familyBMembers}
              onChange={(e) => { setFamilyBMembers(e.target.value); setShowResults(false) }}
              placeholder="Members"
            />
          </div>
        </div>
      </section>

      {/* Bill Details */}
      <section className="card card--delay-2" id="bill-details">
        <div className="card__header">
          <div className="card__icon card__icon--green">🧾</div>
          <div>
            <h2 className="card__title">Bill Details</h2>
            <p className="card__description">Enter the total water bill and billing period</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="totalBill">Total Bill (₹)</label>
            <input
              id="totalBill"
              className="form-input"
              type="number"
              min="0"
              step="0.01"
              value={totalBill}
              onChange={(e) => { setTotalBill(e.target.value); setShowResults(false) }}
              placeholder="e.g., 2500"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="billingDays">Billing Duration (days)</label>
            <input
              id="billingDays"
              className="form-input"
              type="number"
              min="1"
              value={billingDays}
              onChange={(e) => { setBillingDays(e.target.value); setShowResults(false) }}
              placeholder="e.g., 30"
            />
          </div>
        </div>
      </section>

      {/* Guest Management */}
      <section className="card card--delay-3" id="guest-management">
        <div className="card__header">
          <div className="card__icon card__icon--amber">🏠</div>
          <div>
            <h2 className="card__title">Guests</h2>
            <p className="card__description">Add any guests who stayed during the billing period</p>
          </div>
        </div>

        {/* Add Guest Form */}
        <div className="guest-form">
          <div className="form-group">
            <label className="form-label" htmlFor="guestCount">No. of Guests</label>
            <input
              id="guestCount"
              className="form-input"
              type="number"
              min="0.5"
              step="0.5"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              placeholder="1"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="guestDays">Days Stayed</label>
            <input
              id="guestDays"
              className="form-input"
              type="number"
              min="1"
              value={guestDays}
              onChange={(e) => setGuestDays(e.target.value)}
              placeholder="1"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="guestFamily">Hosted By</label>
            <select
              id="guestFamily"
              className="form-select"
              value={guestFamily}
              onChange={(e) => setGuestFamily(e.target.value)}
            >
              <option value="A">{familyAName || 'Family 1'}</option>
              <option value="B">{familyBName || 'Family 2'}</option>
            </select>
          </div>
          <button
            className="btn btn--primary"
            onClick={addGuest}
            id="addGuestBtn"
            title="Add guest entry"
          >
            <span>＋</span> Add
          </button>
        </div>

        {/* Guest List */}
        <div className="guest-list">
          {guests.length === 0 ? (
            <div className="guest-list__empty">
              <div className="guest-list__empty-icon">🛋️</div>
              <p>No guests added yet</p>
              <p style={{ marginTop: '4px', fontSize: '0.75rem' }}>
                Add guest entries above if any guests stayed during the billing period
              </p>
            </div>
          ) : (
            guests.map((guest, index) => (
              <div
                className="guest-item"
                key={guest.id}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="guest-item__info">
                  <span
                    className={`guest-item__badge guest-item__badge--family-${guest.family.toLowerCase()}`}
                  >
                    {guest.family === 'A' ? (familyAName || 'Family 1') : (familyBName || 'Family 2')}
                  </span>
                  <div className="guest-item__detail">
                    <span className="guest-item__primary">
                      {guest.count} guest{guest.count !== 1 ? 's' : ''}
                    </span>
                    <span className="guest-item__secondary">
                      {guest.days} day{guest.days > 1 ? 's' : ''} · {(guest.count * guest.days).toFixed(1).replace(/\.0$/, '')} person-day{guest.count * guest.days !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <button
                  className="btn btn--danger btn--icon"
                  onClick={() => removeGuest(guest.id)}
                  title="Remove guest entry"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Calculate Button */}
      <section className="section-actions card--delay-4" style={{ animation: 'fadeInUp 0.6s ease-out 0.4s both' }}>
        <button
          className="btn btn--calculate"
          onClick={handleCalculate}
          id="calculateBtn"
          disabled={!totalBill || totalBill <= 0 || !billingDays || billingDays <= 0}
          style={{ opacity: (!totalBill || totalBill <= 0) ? 0.5 : 1 }}
        >
          💧 Calculate Fair Share
        </button>
      </section>

      {/* Results */}
      {showResults && results && (
        <section className="results" id="results-section">
          <div className="card" style={{ animationDelay: '0.1s' }}>
            <div className="card__header">
              <div className="card__icon card__icon--green">📊</div>
              <div>
                <h2 className="card__title">Bill Breakdown</h2>
                <p className="card__description">
                  Based on {results.totalPersonDays.toFixed(1).replace(/\.0$/, '')} total person-days at{' '}
                  {formatCurrency(results.costPerPersonDay)}/person-day
                </p>
              </div>
            </div>

            {/* Share Cards */}
            <div className="results-grid">
              <div className="result-card result-card--family-a">
                <div className="result-card__label">{familyAName || 'Family 1'}</div>
                <div className="result-card__amount result-card__amount--a">
                  <span className="result-card__currency">₹</span>
                  {results.familyA.share.toFixed(2)}
                </div>
                <div className="result-card__meta">
                  <span>{results.familyA.percentage}% of total bill</span>
                  <span>{results.familyA.totalPersonDays.toFixed(1).replace(/\.0$/, '')} person-days</span>
                </div>
              </div>
              <div className="result-card result-card--family-b">
                <div className="result-card__label">{familyBName || 'Family 2'}</div>
                <div className="result-card__amount result-card__amount--b">
                  <span className="result-card__currency">₹</span>
                  {results.familyB.share.toFixed(2)}
                </div>
                <div className="result-card__meta">
                  <span>{results.familyB.percentage}% of total bill</span>
                  <span>{results.familyB.totalPersonDays.toFixed(1).replace(/\.0$/, '')} person-days</span>
                </div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="breakdown">
              <h3 className="breakdown__title">📋 Detailed Breakdown</h3>

              <div className="breakdown__row">
                <span className="breakdown__row-label">Total Bill Amount</span>
                <span className="breakdown__row-value">{formatCurrency(parseFloat(totalBill))}</span>
              </div>
              <div className="breakdown__row">
                <span className="breakdown__row-label">Billing Duration</span>
                <span className="breakdown__row-value">{billingDays} days</span>
              </div>
              <div className="breakdown__row">
                <span className="breakdown__row-label">Cost per Person-Day</span>
                <span className="breakdown__row-value">{formatCurrency(results.costPerPersonDay)}</span>
              </div>

              <div className="divider" />

              <div className="breakdown__row">
                <span className="breakdown__row-label">
                  {familyAName || 'Family 1'} — {familyAMembers} member{parseInt(familyAMembers) !== 1 ? 's' : ''} × {billingDays} days
                </span>
                <span className="breakdown__row-value">{results.familyA.basePersonDays.toFixed(1).replace(/\.0$/, '')} person-days</span>
              </div>
              {results.familyA.guestPersonDays > 0 && (
                <div className="breakdown__row">
                  <span className="breakdown__row-label">
                    {familyAName || 'Family 1'} — Guest person-days
                  </span>
                  <span className="breakdown__row-value">+{results.familyA.guestPersonDays.toFixed(1).replace(/\.0$/, '')} person-days</span>
                </div>
              )}

              <div className="breakdown__row">
                <span className="breakdown__row-label">
                  {familyBName || 'Family 2'} — {familyBMembers} member{parseInt(familyBMembers) !== 1 ? 's' : ''} × {billingDays} days
                </span>
                <span className="breakdown__row-value">{results.familyB.basePersonDays.toFixed(1).replace(/\.0$/, '')} person-days</span>
              </div>
              {results.familyB.guestPersonDays > 0 && (
                <div className="breakdown__row">
                  <span className="breakdown__row-label">
                    {familyBName || 'Family 2'} — Guest person-days
                  </span>
                  <span className="breakdown__row-value">+{results.familyB.guestPersonDays.toFixed(1).replace(/\.0$/, '')} person-days</span>
                </div>
              )}

              <div className="breakdown__row breakdown__row--highlight">
                <span className="breakdown__row-label">{familyAName || 'Family 1'} Share</span>
                <span className="breakdown__row-value" style={{ color: 'var(--color-family-a)' }}>
                  {formatCurrency(results.familyA.share)}
                </span>
              </div>
              <div className="breakdown__row breakdown__row--highlight">
                <span className="breakdown__row-label">{familyBName || 'Family 2'} Share</span>
                <span className="breakdown__row-value" style={{ color: 'var(--color-family-b)' }}>
                  {formatCurrency(results.familyB.share)}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>WaterSplit — Fair billing, made simple. 💧</p>
      </footer>
    </div>
  )
}

export default App
