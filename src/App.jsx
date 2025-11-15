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
  const [driveUrl, setDriveUrl] = useState('') // Google Drive URL from response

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
    setDriveUrl('') // Clear previous drive URL
    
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
      let url = ''
      
      // Check if the response contains a message and Google Drive URL
      if (data) {
        // Extract the message
        if (data.message) {
          successMessage = data.message
        } else if (data.응답) {
          successMessage = data.응답
        } else if (typeof data === 'string') {
          successMessage = data
        }
        
        // Extract Google Drive URL (webViewLink)
        if (data.webViewLink) {
          url = data.webViewLink
        } else if (data.file?.webViewLink) {
          url = data.file.webViewLink
        } else if (data.googleDriveInfo?.webViewLink) {
          url = data.googleDriveInfo.webViewLink
        }
      }
      
      setMessage(successMessage)
      setDriveUrl(url)
      setMessageType('success')
      setTopic('') // Clear input on success
      
      // Clear message after 15 seconds (longer to give time to click the link)
      setTimeout(() => {
        setMessage('')
        setMessageType('')
        setDriveUrl('')
      }, 15000)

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
            <p>{message}</p>
            {driveUrl && (
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="drive-link"
              >
                Google Drive에서 파일 보기
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App


