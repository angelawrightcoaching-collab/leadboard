import { useState } from 'react'

const ACCESS_CODE = 'LEAD2024'

export default function AccessGate({ onSuccess }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (code === ACCESS_CODE) {
      localStorage.setItem('lb_access_granted', 'true')
      onSuccess()
    } else {
      setError('Incorrect access code. Please try again.')
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0A0F1A',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div style={{ textAlign: 'center', width: '100%', maxWidth: '360px', padding: '0 24px' }}>
        <div style={{ marginBottom: '40px' }}>
          <svg
            width="52"
            height="52"
            viewBox="0 0 52 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ display: 'block', margin: '0 auto 16px' }}
          >
            <rect x="4" y="8" width="44" height="34" rx="5" stroke="#14B8A6" strokeWidth="2.5" fill="none" />
            <rect x="11" y="24" width="7" height="12" rx="2" fill="#14B8A6" />
            <rect x="22" y="18" width="7" height="18" rx="2" fill="#14B8A6" />
            <rect x="33" y="21" width="7" height="15" rx="2" fill="#14B8A6" />
            <line x1="22" y1="46" x2="30" y2="46" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="26" y1="42" x2="26" y2="46" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: '30px', fontWeight: '700', color: '#14B8A6', letterSpacing: '-0.5px' }}>
            LeadBoard
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={code}
            onChange={e => { setCode(e.target.value); setError('') }}
            placeholder="Enter access code"
            autoFocus
            autoComplete="off"
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '8px',
              border: `1px solid ${error ? '#EF4444' : '#1E3A5F'}`,
              background: '#0F172A',
              color: '#F1F5F9',
              fontSize: '16px',
              marginBottom: '12px',
              boxSizing: 'border-box',
              outline: 'none',
            }}
          />
          {error && (
            <div style={{ color: '#F87171', fontSize: '14px', marginBottom: '12px', textAlign: 'left' }}>
              {error}
            </div>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: '#14B8A6',
              color: '#0A0F1A',
              fontSize: '16px',
              fontWeight: '700',
              cursor: 'pointer',
              letterSpacing: '0.25px',
            }}
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  )
}
