import { useState } from 'react'
import './App.css'

// Webhook URL: Using Vercel serverless function as proxy to handle CORS
// The user's input (주제) will be sent as the "topic" field in the JSON body
// The proxy function forwards the request to the n8n webhook
const WEBHOOK_URL = '/api/submit-topic'

function App() {
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' or 'error'

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate input
    if (!topic.trim()) {
      setMessage('주제를 입력해주세요.')
      setMessageType('error')
      return
    }

    setLoading(true)
    setMessage('')
    
    try {
      // Send POST request to n8n webhook
      // The user's input (topic state) is sent as the "topic" field in the JSON body
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic.trim() // User's input mapped to "topic" field
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      // Parse the response
      const data = await response.json().catch(() => null)
      
      // Success - use response message if available, otherwise use default
      let successMessage = '성공적으로 워크플로우가 실행되었습니다!'
      
      // Check if the response contains a message or file info
      if (data) {
        if (data.message) {
          successMessage = data.message
        } else if (data.응답) {
          successMessage = data.응답
        } else if (typeof data === 'string') {
          successMessage = data
        }
        
        // If there's file info, append it
        if (data.fileInfo || data.file || data.googleDriveInfo) {
          const fileInfo = data.fileInfo || data.file || data.googleDriveInfo
          successMessage += fileInfo ? `\n파일 정보: ${JSON.stringify(fileInfo)}` : ''
        }
      }
      
      setMessage(successMessage)
      setMessageType('success')
      setTopic('') // Clear input on success
      
      // Clear message after 8 seconds (longer if there's file info)
      setTimeout(() => {
        setMessage('')
        setMessageType('')
      }, 8000)

    } catch (error) {
      // Error handling
      console.error('Error sending request:', error)
      setMessage('요청 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    // Allow submitting with Enter key
    if (e.key === 'Enter' && !loading) {
      handleSubmit(e)
    }
  }

  return (
    <div className="app">
      <div className="card">
        <h1 className="title">테크 팟캐스트 주제 입력</h1>
        <p className="description">테크 관련 주제를 입력해주세요</p>
        
        <form onSubmit={handleSubmit} className="form">
          <label htmlFor="topic-input" className="label">
            주제
          </label>
          <input
            id="topic-input"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="테크 관련 주제를 입력해주세요"
            className="input"
            disabled={loading}
            aria-describedby="topic-description message"
            aria-required="true"
          />
          <p id="topic-description" className="sr-only">
            테크 관련 주제를 입력하는 필드입니다.
          </p>
          
          <button
            type="submit"
            className="button"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? '전송 중...' : '주제 보내기'}
          </button>
        </form>

        {/* Status message with ARIA live region for accessibility */}
        {message && (
          <div
            id="message"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={`message ${messageType}`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  )
}

export default App


