import { useEffect, useState } from 'react'
import { createRoom, deleteRoom, updateRoom } from '../../api/adminApi'
import { getRoomDetail, getRooms } from '../../api/roomApi'
import { getItemsFromResponse, getObjectFromResponse } from '../../api/responseUtils'

const initialFormData = {
  name: '',
  description: '',
  location: '',
  capacity: '',
  hourlyPrice: '',
}

function AdminRoomPage() {
  const [formData, setFormData] = useState(initialFormData)
  const [rooms, setRooms] = useState([])
  const [editingRoomId, setEditingRoomId] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRoomsLoading, setIsRoomsLoading] = useState(true)
  const [actionRoomId, setActionRoomId] = useState(null)

  const fetchRooms = async () => {
    setIsRoomsLoading(true)

    try {
      const response = await getRooms()
      setRooms(getItemsFromResponse(response.data, ['rooms']))
    } catch {
      setErrorMessage('스터디룸 목록을 불러오지 못했습니다.')
    } finally {
      setIsRoomsLoading(false)
    }
  }

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const response = await getRooms()
        setRooms(getItemsFromResponse(response.data, ['rooms']))
      } catch {
        setErrorMessage('스터디룸 목록을 불러오지 못했습니다.')
      } finally {
        setIsRoomsLoading(false)
      }
    }

    loadRooms()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((prevFormData) => ({
      ...prevFormData,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const roomData = {
        name: formData.name,
        description: formData.description,
        location: formData.location,
        capacity: Number(formData.capacity),
        hourlyPrice: Number(formData.hourlyPrice),
        status: 'AVAILABLE',
      }

      if (editingRoomId) {
        await updateRoom(editingRoomId, roomData)
      } else {
        await createRoom({
          name: roomData.name,
          description: roomData.description,
          location: roomData.location,
          capacity: roomData.capacity,
          hourlyPrice: roomData.hourlyPrice,
        })
      }

      setFormData(initialFormData)
      setEditingRoomId(null)
      setSuccessMessage(editingRoomId ? '스터디룸이 수정되었습니다.' : '스터디룸이 등록되었습니다.')
      await fetchRooms()
    } catch (error) {
      const message =
        error.response?.data?.message ?? '스터디룸 저장에 실패했습니다.'

      setErrorMessage(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditRoom = async (roomId) => {
    setSuccessMessage('')
    setErrorMessage('')
    setActionRoomId(roomId)

    try {
      const response = await getRoomDetail(roomId)
      const room = getObjectFromResponse(response.data)

      setEditingRoomId(roomId)
      setFormData({
        name: room?.name ?? '',
        description: room?.description ?? '',
        location: room?.location ?? '',
        capacity: room?.capacity ? String(room.capacity) : '',
        hourlyPrice: room?.hourlyPrice ? String(room.hourlyPrice) : '',
      })
    } catch {
      setErrorMessage('스터디룸 상세 정보를 불러오지 못했습니다.')
    } finally {
      setActionRoomId(null)
    }
  }

  const handleCancelEdit = () => {
    setEditingRoomId(null)
    setFormData(initialFormData)
    setErrorMessage('')
    setSuccessMessage('')
  }

  const handleDeleteRoom = async (roomId) => {
    const shouldDelete = window.confirm('이 스터디룸을 비활성화하시겠습니까?')

    if (!shouldDelete) {
      return
    }

    setSuccessMessage('')
    setErrorMessage('')
    setActionRoomId(roomId)

    try {
      await deleteRoom(roomId)
      setSuccessMessage('스터디룸이 비활성화되었습니다.')
      await fetchRooms()
    } catch (error) {
      const message =
        error.response?.data?.message ?? '스터디룸 비활성화에 실패했습니다.'

      setErrorMessage(message)
    } finally {
      setActionRoomId(null)
    }
  }

  return (
    <section className="admin-page">
      <div className="page-header">
        <h1>스터디룸 관리</h1>
        <p>예약 서비스에 노출할 스터디룸 정보를 등록하세요.</p>
      </div>

      <div className="admin-form-panel">
        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="form-field" htmlFor="room-name">
            <span>이름</span>
            <input
              id="room-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </label>

          <label className="form-field" htmlFor="room-description">
            <span>설명</span>
            <textarea
              id="room-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              required
            />
          </label>

          <label className="form-field" htmlFor="room-location">
            <span>위치</span>
            <input
              id="room-location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </label>

          <div className="form-grid">
            <label className="form-field" htmlFor="room-capacity">
              <span>수용 인원</span>
              <input
                id="room-capacity"
                name="capacity"
                type="number"
                min="1"
                value={formData.capacity}
                onChange={handleChange}
                required
              />
            </label>

            <label className="form-field" htmlFor="room-hourly-price">
              <span>시간당 금액</span>
              <input
                id="room-hourly-price"
                name="hourlyPrice"
                type="number"
                min="0"
                step="100"
                value={formData.hourlyPrice}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          {successMessage && (
            <p className="form-success">{successMessage}</p>
          )}

          {errorMessage && <p className="form-error">{errorMessage}</p>}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? editingRoomId
                ? '수정 중...'
                : '등록 중...'
              : editingRoomId
                ? '스터디룸 수정'
                : '스터디룸 등록'}
          </button>
          {editingRoomId && (
            <button
              className="secondary-button"
              type="button"
              onClick={handleCancelEdit}
              disabled={isSubmitting}
            >
              수정 취소
            </button>
          )}
        </form>
      </div>

      {isRoomsLoading && <p className="state-message">스터디룸 목록을 불러오는 중입니다.</p>}

      {!isRoomsLoading && rooms.length > 0 && (
        <div className="admin-table-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th>방 ID</th>
                <th>이름</th>
                <th>위치</th>
                <th>수용 인원</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room, index) => {
                const roomId = room.roomId ?? room.id

                return (
                  <tr key={roomId ?? `admin-room-${index}`}>
                    <td>{roomId ?? 'ID 없음'}</td>
                    <td>{room.name ?? '이름 없음'}</td>
                    <td>{room.location ?? '위치 없음'}</td>
                    <td>{room.capacity ? `${room.capacity}명` : '인원 정보 없음'}</td>
                    <td>
                      <div className="admin-table-actions">
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => handleEditRoom(roomId)}
                          disabled={!roomId || actionRoomId === roomId}
                        >
                          수정
                        </button>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => handleDeleteRoom(roomId)}
                          disabled={!roomId || actionRoomId === roomId}
                        >
                          비활성화
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default AdminRoomPage
