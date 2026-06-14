import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createOrGetChatRoom,
  getChatMessages,
  sendChatMessage,
} from '../../api/chatApi'
import { getItemsFromResponse, getObjectFromResponse } from '../../api/responseUtils'
import { useAuth } from '../../contexts/useAuth'

const getChatRoomId = (room) => {
  return room?.chatRoomId ?? room?.id
}

const getSenderRole = (message) => {
  return message?.senderRole ?? message?.role ?? ''
}

const formatMessageTime = (value) => {
  if (!value) {
    return ''
  }

  return String(value).replace('T', ' ').slice(5, 16)
}

function AdminChatWidget() {
  const navigate = useNavigate()
  const { isAuthenticated, isAuthLoading, role } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [chatRoom, setChatRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const messagesEndRef = useRef(null)

  const chatRoomId = getChatRoomId(chatRoom)
  const isClosed = chatRoom?.status === 'CLOSED'

  const fetchChatMessages = useCallback(async (roomId, { silent = false } = {}) => {
    if (!roomId) {
      setMessages([])
      return
    }

    if (!silent) {
      setIsLoading(true)
    }

    setErrorMessage('')

    try {
      const response = await getChatMessages(roomId)
      setMessages(getItemsFromResponse(response.data, ['messages']))
    } catch {
      if (!silent) {
        setErrorMessage('메시지 내역을 불러오지 못했습니다.')
      }
    } finally {
      if (!silent) {
        setIsLoading(false)
      }
    }
  }, [])

  const loadChatRoom = useCallback(async () => {
    if (!isAuthenticated) {
      return
    }

    setIsLoading(true)
    setErrorMessage('')

    try {
      const response = await createOrGetChatRoom()
      const fetchedRoom = getObjectFromResponse(response.data)
      const fetchedRoomId = getChatRoomId(fetchedRoom)

      if (!fetchedRoomId) {
        throw new Error('Chat room id is missing.')
      }

      setChatRoom(fetchedRoom)
      await fetchChatMessages(fetchedRoomId)
    } catch {
      setErrorMessage('문의 채팅방을 불러오지 못했습니다.')
      setIsLoading(false)
    }
  }, [fetchChatMessages, isAuthenticated])

  useEffect(() => {
    if (!isOpen || !isAuthenticated || !chatRoomId) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      fetchChatMessages(chatRoomId, { silent: true })
    }, 5000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [chatRoomId, fetchChatMessages, isAuthenticated, isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const handleToggle = () => {
    const nextIsOpen = !isOpen

    setIsOpen(nextIsOpen)

    if (nextIsOpen && isAuthenticated && !chatRoomId) {
      loadChatRoom()
    }

    if (nextIsOpen && isAuthenticated && chatRoomId) {
      fetchChatMessages(chatRoomId)
    }
  }

  const handleLoginClick = () => {
    navigate('/login')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!chatRoomId || !trimmedMessage || isClosed) {
      return
    }

    setIsSending(true)
    setErrorMessage('')

    try {
      const response = await sendChatMessage(chatRoomId, {
        message: trimmedMessage,
      })
      const sentMessage = getObjectFromResponse(response.data)

      if (sentMessage) {
        setMessages((prevMessages) => [...prevMessages, sentMessage])
      } else {
        await fetchChatMessages(chatRoomId)
      }

      setMessage('')
    } catch {
      setErrorMessage('메시지를 전송하지 못했습니다.')
    } finally {
      setIsSending(false)
    }
  }

  if (isAuthLoading || role === 'ADMIN') {
    return null
  }

  return (
    <div className="admin-chat">
      {isOpen && (
        <section className="admin-chat__panel" aria-label="관리자 문의 채팅">
          <div className="admin-chat__header">
            <div>
              <h2>관리자 문의</h2>
              <p>예약과 이용 관련 문의를 남겨주세요.</p>
            </div>
            <button
              className="admin-chat__close"
              type="button"
              aria-label="채팅 닫기"
              onClick={() => setIsOpen(false)}
            >
              x
            </button>
          </div>

          {!isAuthenticated ? (
            <div className="admin-chat__empty">
              <p>로그인 후 관리자에게 문의할 수 있습니다.</p>
              <button className="primary-button" type="button" onClick={handleLoginClick}>
                로그인
              </button>
            </div>
          ) : (
            <>
              <div className="admin-chat__messages">
                {isLoading && (
                  <p className="state-message state-message--compact">
                    메시지 내역을 불러오는 중입니다.
                  </p>
                )}

                {!isLoading && messages.length === 0 && (
                  <p className="state-message state-message--compact">
                    아직 메시지가 없습니다.
                  </p>
                )}

                {!isLoading &&
                  messages.map((chatMessage, index) => {
                    const senderRole = getSenderRole(chatMessage)
                    const isUserMessage = senderRole === 'USER'

                    return (
                      <div
                        className={
                          isUserMessage
                            ? 'admin-chat__message admin-chat__message--user'
                            : 'admin-chat__message'
                        }
                        key={
                          chatMessage.messageId ??
                          `${chatMessage.chatRoomId}-${chatMessage.createdAt}-${index}`
                        }
                      >
                        <p>{chatMessage.message}</p>
                        <time
                          className="admin-chat__message-time"
                          dateTime={chatMessage.createdAt ?? undefined}
                        >
                          {formatMessageTime(chatMessage.createdAt)}
                        </time>
                      </div>
                    )
                  })}
                <div ref={messagesEndRef} />
              </div>

              {errorMessage && <p className="admin-chat__error">{errorMessage}</p>}

              <form className="admin-chat__form" onSubmit={handleSubmit}>
                <textarea
                  aria-label="문의 내용"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={
                    isClosed ? '종료된 채팅방입니다.' : '문의 내용을 입력하세요'
                  }
                  disabled={isClosed}
                />
                <button
                  type="submit"
                  aria-label="문의 보내기"
                  disabled={isSending || isClosed || message.trim().length === 0}
                >
                  전송
                </button>
              </form>
            </>
          )}
        </section>
      )}

      <button
        className="admin-chat__toggle"
        type="button"
        aria-label={isOpen ? '관리자 문의 닫기' : '관리자 문의 열기'}
        onClick={handleToggle}
      >
        <span aria-hidden="true">?</span>
      </button>
    </div>
  )
}

export default AdminChatWidget
