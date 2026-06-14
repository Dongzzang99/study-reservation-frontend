import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  closeAdminChatRoom,
  getAdminChatRooms,
  getChatMessages,
  sendChatMessage,
} from '../../api/chatApi'
import { getItemsFromResponse, getObjectFromResponse } from '../../api/responseUtils'

const getChatRoomId = (room) => {
  return room?.chatRoomId ?? room?.id
}

const formatDateTime = (value) => {
  if (!value) {
    return '시간 정보 없음'
  }

  return String(value).replace('T', ' ').slice(0, 16)
}

const getSenderRole = (message) => {
  return message?.senderRole ?? message?.role ?? ''
}

function AdminChatPage() {
  const [rooms, setRooms] = useState([])
  const [selectedRoomId, setSelectedRoomId] = useState(null)
  const [messages, setMessages] = useState([])
  const [replyMessage, setReplyMessage] = useState('')
  const [isRoomLoading, setIsRoomLoading] = useState(true)
  const [isMessageLoading, setIsMessageLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [roomErrorMessage, setRoomErrorMessage] = useState('')
  const [messageErrorMessage, setMessageErrorMessage] = useState('')

  const selectedRoom = useMemo(() => {
    return rooms.find((room) => getChatRoomId(room) === selectedRoomId) ?? null
  }, [rooms, selectedRoomId])

  const fetchRooms = useCallback(async ({ preserveSelection = true } = {}) => {
    setRoomErrorMessage('')

    try {
      const response = await getAdminChatRooms()
      const fetchedRooms = getItemsFromResponse(response.data, [
        'rooms',
        'chatRooms',
      ])
      const firstRoomId = getChatRoomId(fetchedRooms[0]) ?? null

      setRooms(fetchedRooms)
      setSelectedRoomId((prevSelectedRoomId) => {
        if (!preserveSelection || !prevSelectedRoomId) {
          return firstRoomId
        }

        const hasSelectedRoom = fetchedRooms.some(
          (room) => getChatRoomId(room) === prevSelectedRoomId,
        )

        return hasSelectedRoom ? prevSelectedRoomId : firstRoomId
      })
    } catch {
      setRoomErrorMessage('채팅방 목록을 불러오지 못했습니다.')
    } finally {
      setIsRoomLoading(false)
    }
  }, [])

  const fetchMessages = useCallback(async (chatRoomId) => {
    if (!chatRoomId) {
      setMessages([])
      return
    }

    setIsMessageLoading(true)
    setMessageErrorMessage('')

    try {
      const response = await getChatMessages(chatRoomId)
      setMessages(getItemsFromResponse(response.data, ['messages']))
    } catch {
      setMessageErrorMessage('메시지 내역을 불러오지 못했습니다.')
    } finally {
      setIsMessageLoading(false)
    }
  }, [])

  useEffect(() => {
    let isActive = true

    const loadRooms = async () => {
      try {
        const response = await getAdminChatRooms()

        if (!isActive) {
          return
        }

        const fetchedRooms = getItemsFromResponse(response.data, [
          'rooms',
          'chatRooms',
        ])
        const firstRoomId = getChatRoomId(fetchedRooms[0]) ?? null

        setRooms(fetchedRooms)
        setSelectedRoomId(firstRoomId)
        setMessages([])
        setIsMessageLoading(Boolean(firstRoomId))
      } catch {
        if (isActive) {
          setRoomErrorMessage('채팅방 목록을 불러오지 못했습니다.')
        }
      } finally {
        if (isActive) {
          setIsRoomLoading(false)
        }
      }
    }

    loadRooms()

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!selectedRoomId) {
      return undefined
    }

    let isActive = true

    const loadMessages = async () => {
      try {
        const response = await getChatMessages(selectedRoomId)

        if (!isActive) {
          return
        }

        setMessages(getItemsFromResponse(response.data, ['messages']))
        setMessageErrorMessage('')
      } catch {
        if (isActive) {
          setMessageErrorMessage('메시지 내역을 불러오지 못했습니다.')
        }
      } finally {
        if (isActive) {
          setIsMessageLoading(false)
        }
      }
    }

    loadMessages()

    return () => {
      isActive = false
    }
  }, [selectedRoomId])

  const handleRoomClick = (chatRoomId) => {
    setSelectedRoomId(chatRoomId)
    setReplyMessage('')
    setMessages([])
    setMessageErrorMessage('')
    setIsMessageLoading(true)
  }

  const handleRefresh = async () => {
    setIsRoomLoading(true)
    await fetchRooms()

    if (selectedRoomId) {
      setIsMessageLoading(true)
      await fetchMessages(selectedRoomId)
    }
  }

  const handleSendReply = async (event) => {
    event.preventDefault()

    const trimmedMessage = replyMessage.trim()

    if (!selectedRoomId || !trimmedMessage) {
      return
    }

    setIsSending(true)
    setMessageErrorMessage('')

    try {
      const response = await sendChatMessage(selectedRoomId, {
        message: trimmedMessage,
      })
      const sentMessage = getObjectFromResponse(response.data)

      if (sentMessage) {
        setMessages((prevMessages) => [...prevMessages, sentMessage])
      } else {
        await fetchMessages(selectedRoomId)
      }

      setReplyMessage('')
      await fetchRooms()
    } catch {
      setMessageErrorMessage('답변을 전송하지 못했습니다.')
    } finally {
      setIsSending(false)
    }
  }

  const handleCloseRoom = async () => {
    if (!selectedRoomId) {
      return
    }

    const shouldClose = window.confirm('채팅방을 종료하시겠습니까?')

    if (!shouldClose) {
      return
    }

    setIsClosing(true)
    setMessageErrorMessage('')

    try {
      await closeAdminChatRoom(selectedRoomId)
      await fetchRooms()
    } catch {
      setMessageErrorMessage('채팅방을 종료하지 못했습니다.')
    } finally {
      setIsClosing(false)
    }
  }

  const isSelectedRoomClosed = selectedRoom?.status === 'CLOSED'

  return (
    <section className="admin-page">
      <div className="page-header admin-chat-page__header">
        <div>
          <h1>문의 채팅</h1>
          <p>사용자가 남긴 문의를 확인하고 답변을 전송하세요.</p>
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={handleRefresh}
          disabled={isRoomLoading || isMessageLoading}
        >
          새로고침
        </button>
      </div>

      <div className="admin-chat-page">
        <aside className="admin-chat-room-list" aria-label="문의 채팅방 목록">
          <div className="admin-chat-room-list__header">
            <h2>채팅방 목록</h2>
            <span>{rooms.length}개</span>
          </div>

          {isRoomLoading && (
            <p className="state-message state-message--compact">
              채팅방 목록을 불러오는 중입니다.
            </p>
          )}

          {!isRoomLoading && roomErrorMessage && (
            <p className="state-message state-message--error state-message--compact">
              {roomErrorMessage}
            </p>
          )}

          {!isRoomLoading && !roomErrorMessage && rooms.length === 0 && (
            <p className="state-message state-message--compact">
              등록된 문의 채팅방이 없습니다.
            </p>
          )}

          {!isRoomLoading && !roomErrorMessage && rooms.length > 0 && (
            <div className="admin-chat-room-list__items">
              {rooms.map((room) => {
                const chatRoomId = getChatRoomId(room)
                const isActive = chatRoomId === selectedRoomId
                const unreadCount = Number(room.unreadCount ?? 0)

                return (
                  <button
                    className={
                      isActive
                        ? 'admin-chat-room-item admin-chat-room-item--active'
                        : 'admin-chat-room-item'
                    }
                    key={chatRoomId}
                    type="button"
                    onClick={() => handleRoomClick(chatRoomId)}
                  >
                    <div className="admin-chat-room-item__top">
                      <strong>#{chatRoomId}</strong>
                      <span
                        className={
                          room.status === 'CLOSED'
                            ? 'status-badge status-badge--closed'
                            : 'status-badge'
                        }
                      >
                        {room.status ?? '상태 없음'}
                      </span>
                    </div>
                    <div className="admin-chat-room-item__member">
                      <span>{room.memberName ?? '회원 이름 없음'}</span>
                      <small>{room.memberEmail ?? '회원 이메일 없음'}</small>
                    </div>
                    <p>{room.lastMessage ?? '최근 메시지가 없습니다.'}</p>
                    <div className="admin-chat-room-item__meta">
                      <time dateTime={room.lastMessageAt ?? undefined}>
                        {formatDateTime(room.lastMessageAt)}
                      </time>
                      {unreadCount > 0 && (
                        <span className="admin-chat-room-item__unread">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </aside>

        <section className="admin-chat-manager" aria-label="문의 메시지">
          {!selectedRoomId && (
            <p className="state-message">확인할 채팅방을 선택하세요.</p>
          )}

          {selectedRoomId && (
            <>
              <div className="admin-chat-manager__header">
                <div>
                  <h2>채팅방 #{selectedRoomId}</h2>
                  {selectedRoom && (
                    <p>
                      {selectedRoom.memberName ?? '회원 이름 없음'} ·{' '}
                      {selectedRoom.memberEmail ?? '회원 이메일 없음'}
                    </p>
                  )}
                </div>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={handleCloseRoom}
                  disabled={isClosing || isSelectedRoomClosed}
                >
                  {isSelectedRoomClosed ? '종료됨' : '채팅 종료'}
                </button>
              </div>

              {messageErrorMessage && (
                <p className="form-error">{messageErrorMessage}</p>
              )}

              <div className="admin-chat-manager__messages">
                {isMessageLoading && (
                  <p className="state-message state-message--compact">
                    메시지 내역을 불러오는 중입니다.
                  </p>
                )}

                {!isMessageLoading && messages.length === 0 && (
                  <p className="state-message state-message--compact">
                    아직 메시지가 없습니다.
                  </p>
                )}

                {!isMessageLoading &&
                  messages.map((chatMessage) => {
                    const senderRole = getSenderRole(chatMessage)
                    const isAdminMessage = senderRole === 'ADMIN'

                    return (
                      <article
                        className={
                          isAdminMessage
                            ? 'admin-chat-manager__message admin-chat-manager__message--admin'
                            : 'admin-chat-manager__message admin-chat-manager__message--user'
                        }
                        key={
                          chatMessage.messageId ??
                          `${chatMessage.chatRoomId}-${chatMessage.createdAt}`
                        }
                      >
                        <span>{senderRole || 'UNKNOWN'}</span>
                        <p>{chatMessage.message}</p>
                        <time dateTime={chatMessage.createdAt ?? undefined}>
                          {formatDateTime(chatMessage.createdAt)}
                        </time>
                      </article>
                    )
                  })}
              </div>

              <form className="admin-chat-manager__form" onSubmit={handleSendReply}>
                <label className="form-field" htmlFor="admin-chat-reply">
                  <span>답변 입력</span>
                  <textarea
                    id="admin-chat-reply"
                    value={replyMessage}
                    onChange={(event) => setReplyMessage(event.target.value)}
                    placeholder="답변 내용을 입력하세요"
                    disabled={isSelectedRoomClosed}
                  />
                </label>
                <button
                  className="primary-button"
                  type="submit"
                  disabled={
                    isSending ||
                    isSelectedRoomClosed ||
                    replyMessage.trim().length === 0
                  }
                >
                  답변 전송
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </section>
  )
}

export default AdminChatPage
