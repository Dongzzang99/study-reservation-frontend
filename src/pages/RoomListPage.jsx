import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRooms } from '../api/roomApi'
import { getItemsFromResponse } from '../api/responseUtils'

function RoomListPage() {
  const navigate = useNavigate()
  const [rooms, setRooms] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await getRooms()
        setRooms(getItemsFromResponse(response.data, ['rooms']))
      } catch {
        setErrorMessage('스터디룸 목록을 불러오지 못했습니다.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRooms()
  }, [])

  return (
    <section className="room-list-page">
      <div className="page-header">
        <h1>스터디룸</h1>
        <p>예약 가능한 스터디룸을 확인하고 원하는 공간을 선택하세요.</p>
      </div>

      {isLoading && <p className="state-message">스터디룸 목록을 불러오는 중입니다.</p>}

      {!isLoading && errorMessage && (
        <p className="state-message state-message--error">{errorMessage}</p>
      )}

      {!isLoading && !errorMessage && rooms.length === 0 && (
        <p className="state-message">등록된 스터디룸이 없습니다.</p>
      )}

      {!isLoading && !errorMessage && rooms.length > 0 && (
        <div className="room-card-grid">
          {rooms.map((room, index) => {
            const roomId = room.id ?? room.roomId
            const capacity = room.capacity ?? room.maxCapacity

            return (
              <article className="room-card" key={roomId ?? `room-${index}`}>
                <div className="room-card__body">
                  <h2>{room.name ?? room.roomName ?? '이름 없는 스터디룸'}</h2>
                  <dl className="room-card__details">
                    <div>
                      <dt>위치</dt>
                      <dd>{room.location ?? room.address ?? '위치 정보 없음'}</dd>
                    </div>
                    <div>
                      <dt>수용 인원</dt>
                      <dd>{capacity ? `${capacity}명` : '인원 정보 없음'}</dd>
                    </div>
                  </dl>
                </div>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => navigate(`/rooms/${roomId}`)}
                  disabled={!roomId}
                >
                  상세보기
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default RoomListPage
