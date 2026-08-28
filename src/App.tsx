// src/App.tsx
import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'

const API_BASE_URL = 'https://infrapulse-backend.onrender.com'
const CLIENT_TOKEN =
  'JPayZIfQHEmhaQzpDfhOld73Q7GFrcxdLwalPus88taEJqfTU3aeHO02gAOeayHf'

interface ProcessItem {
  id: string
  name: string
  status: string
}

export default function App () {
  const [processes, setProcesses] = useState<ProcessItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  const [targetIp, setTargetIp] = useState<string>(
    localStorage.getItem('targetIp') || ''
  )
  const [sshUser, setSshUser] = useState<string>(
    localStorage.getItem('sshUser') || 'root'
  )
  const [sshSecret, setSshSecret] = useState<string>(
    localStorage.getItem('sshSecret') || ''
  )

  const [isConfigured, setIsConfigured] = useState<boolean>(
    !!localStorage.getItem('targetIp')
  )
  const [error, setError] = useState<string | null>(null)

  const fetchProcesses = async () => {
    try {
      setError(null)
      const res = await axios.get(`${API_BASE_URL}/api/containers`, {
        headers: {
          Authorization: `Bearer ${CLIENT_TOKEN}`,
          'X-Target-Host': targetIp,
          'X-SSH-User': sshUser,
          'X-SSH-Secret': sshSecret
        }
      })
      setProcesses(res.data.containers || res.data)
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          'Failed to fetch processes from target host via SSH'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isConfigured || !targetIp) return
    fetchProcesses()
    const interval = setInterval(fetchProcesses, 5000)
    return () => clearInterval(interval)
  }, [isConfigured, targetIp])

  const handleConfigSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!targetIp || !sshSecret) return
    localStorage.setItem('targetIp', targetIp)
    localStorage.setItem('sshUser', sshUser)
    localStorage.setItem('sshSecret', sshSecret)
    setIsConfigured(true)
    setLoading(true)
  }

  const handleChangeTarget = () => {
    localStorage.removeItem('targetIp')
    localStorage.removeItem('sshUser')
    localStorage.removeItem('sshSecret')
    setIsConfigured(false)
    setTargetIp('')
    setSshUser('root')
    setSshSecret('')
    setProcesses([])
  }

  const restartProcess = async (id: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/containers/${id}/restart`,
        { host: targetIp, sshUser: sshUser, sshSecret: sshSecret },
        {
          headers: { Authorization: `Bearer ${CLIENT_TOKEN}` }
        }
      )
      alert(`Restart command sent for process ${id}`)
      fetchProcesses()
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to execute action')
    }
  }

  if (!isConfigured) {
    return (
      <div
        style={{
          maxWidth: '420px',
          margin: '60px auto',
          padding: '30px',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          fontFamily: 'sans-serif'
        }}
      >
        <h2 style={{ marginBottom: '10px', color: '#333' }}>
          🚀 InfraPulse Remote Monitor
        </h2>
        <p style={{ fontSize: '13px', color: '#666', marginBottom: '20px' }}>
          Enter server credentials to monitor and manage containers securely via
          SSH.
        </p>
        <form
          onSubmit={handleConfigSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
        >
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}
            >
              Server IP / Host
            </label>
            <input
              type='text'
              value={targetIp}
              onChange={e => setTargetIp(e.target.value)}
              placeholder='192.168.1.50'
              required
              style={{
                width: '100%',
                padding: '10px',
                boxSizing: 'border-box',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}
            >
              SSH Username
            </label>
            <input
              type='text'
              value={sshUser}
              onChange={e => setSshUser(e.target.value)}
              placeholder='root'
              required
              style={{
                width: '100%',
                padding: '10px',
                boxSizing: 'border-box',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}
            >
              SSH Password / Private Key
            </label>
            <input
              type='password'
              value={sshSecret}
              onChange={e => setSshSecret(e.target.value)}
              placeholder='••••••••'
              required
              style={{
                width: '100%',
                padding: '10px',
                boxSizing: 'border-box',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
            />
          </div>
          <button
            type='submit'
            style={{
              padding: '12px',
              background: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '10px'
            }}
          >
            Connect & Monitor
          </button>
        </form>
      </div>
    )
  }

  return (
    <div
      style={{
        padding: '20px',
        fontFamily: 'sans-serif',
        background: '#f4f4f9',
        minHeight: '100vh'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div>
          <h1 style={{ color: '#333', margin: 0 }}>
            🚀 InfraPulse Web Dashboard
          </h1>
          <p style={{ margin: '5px 0 0', color: '#666' }}>
            Connected Server: <strong>{targetIp}</strong> ({sshUser})
          </p>
        </div>
        <button
          onClick={handleChangeTarget}
          style={{
            padding: '8px 16px',
            background: '#6c757d',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Change Target
        </button>
      </div>

      {error && (
        <div
          style={{
            marginTop: '20px',
            padding: '10px',
            background: '#f8d7da',
            color: '#721c24',
            borderRadius: '4px'
          }}
        >
          Error: {error}
        </div>
      )}

      {loading ? (
        <p style={{ marginTop: '40px' }}>
          Connecting via SSH and fetching processes from {targetIp}...
        </p>
      ) : (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            background: '#fff',
            marginTop: '20px',
            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
          }}
        >
          <thead>
            <tr
              style={{
                background: '#007bff',
                color: '#fff',
                textAlign: 'left'
              }}
            >
              <th style={{ padding: '10px' }}>ID</th>
              <th style={{ padding: '10px' }}>Name</th>
              <th style={{ padding: '10px' }}>Status</th>
              <th style={{ padding: '10px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {processes.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#666'
                  }}
                >
                  No active containers found on this target.
                </td>
              </tr>
            ) : (
              processes.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '10px' }}>{p.id.substring(0, 12)}</td>
                  <td style={{ padding: '10px' }}>{p.name || 'N/A'}</td>
                  <td style={{ padding: '10px' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        background:
                          p.status.toLowerCase().includes('up') ||
                          p.status === 'running'
                            ? '#d4edda'
                            : '#f8d7da',
                        color:
                          p.status.toLowerCase().includes('up') ||
                          p.status === 'running'
                            ? '#155724'
                            : '#721c24'
                      }}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    <button
                      onClick={() => restartProcess(p.id)}
                      style={{
                        padding: '6px 12px',
                        background: '#dc3545',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Restart
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
