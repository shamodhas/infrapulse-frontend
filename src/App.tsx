import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'

const API_BASE_URL = 'https://infrapulse-backend.onrender.com'

interface ProcessItem {
  id: string
  name: string
  status: string
}

export default function App () {
  const [processes, setProcesses] = useState<ProcessItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [targetIp, setTargetIp] = useState<string>('')
  const [sshUser, setSshUser] = useState<string>('root')
  const [sshKeyOrPass, setSshKeyOrPass] = useState<string>('')
  const [isConfigured, setIsConfigured] = useState<boolean>(false)

  const fetchProcesses = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/containers`, {
        headers: {
          Authorization: 'Bearer test_client_token',
          'X-Target-Host': targetIp,
          'X-SSH-User': sshUser
        }
      })
      setProcesses(res.data)
    } catch (err) {
      console.error('Failed to fetch', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isConfigured) return
    fetchProcesses()
    const interval = setInterval(fetchProcesses, 5000)
    return () => clearInterval(interval)
  }, [isConfigured])

  const handleConfigSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!targetIp) return
    setIsConfigured(true)
    setLoading(true)
  }

  const restartProcess = async (id: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/containers/${id}/restart`,
        { host: targetIp },
        {
          headers: { Authorization: 'Bearer test_client_token' }
        }
      )
      alert(`Action sent for process ${id}`)
      fetchProcesses()
    } catch (err) {
      alert('Failed to execute action')
    }
  }

  if (!isConfigured) {
    return (
      <div
        style={{
          maxWidth: '400px',
          margin: '80px auto',
          padding: '30px',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          fontFamily: 'sans-serif'
        }}
      >
        <h2 style={{ marginBottom: '10px', color: '#333' }}>
          Target Configuration
        </h2>
        <p style={{ fontSize: '14px', color: '#666', marginBottom: '20px' }}>
          Enter the remote server details to monitor processes dynamically.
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
              SSH Password / Key
            </label>
            <input
              type='password'
              value={sshKeyOrPass}
              onChange={e => setSshKeyOrPass(e.target.value)}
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
            Start Monitoring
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
            Connected Target: <strong>{targetIp}</strong>
          </p>
        </div>
        <button
          onClick={() => setIsConfigured(false)}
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

      {loading ? (
        <p style={{ marginTop: '40px' }}>
          Connecting and fetching processes from {targetIp}...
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
              <th style={{ padding: '10px' }}>PID / ID</th>
              <th style={{ padding: '10px' }}>Name</th>
              <th style={{ padding: '10px' }}>Status</th>
              <th style={{ padding: '10px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {processes.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '10px' }}>{p.id}</td>
                <td style={{ padding: '10px' }}>{p.name || 'N/A'}</td>
                <td style={{ padding: '10px' }}>
                  <span
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background:
                        p.status === 'running' ? '#d4edda' : '#f8d7da',
                      color: p.status === 'running' ? '#155724' : '#721c24'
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
                    Restart / Signal
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
