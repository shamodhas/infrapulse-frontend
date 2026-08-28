import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE_URL = 'https://infrapulse-backend.onrender.com'

export default function App () {
  const [processes, setProcesses] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchProcesses = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/containers`, {
        headers: { Authorization: 'Bearer test_client_token' }
      })
      setProcesses(res.data)
    } catch (err) {
      console.error('Failed to fetch', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProcesses()
    const interval = setInterval(fetchProcesses, 5000)
    return () => clearInterval(interval)
  }, [])

  const restartProcess = async (id: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/containers/${id}/restart`,
        {},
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

  return (
    <div
      style={{
        padding: '20px',
        fontFamily: 'sans-serif',
        background: '#f4f4f9',
        minHeight: '100vh'
      }}
    >
      <h1 style={{ color: '#333' }}>🚀 InfraPulse Web Dashboard</h1>
      <p>Real-time System Processes Monitoring (Cloud Connected)</p>

      {loading ? (
        <p>Loading...</p>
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
            {processes.map((p: any) => (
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
