import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createReservation } from '../api/reservationApi'
import { getItemsFromResponse, getObjectFromResponse } from '../api/responseUtils'
import { getRoomDetail, getTimeSlots } from '../api/roomApi'

const getRoomData = (data) => {
  return getObjectFromResponse(data, ['room'])
}

const getTimeItems = (data) => {
  return getItemsFromResponse(data, ['timeSlots', 'availableTimes', 'times'])
}

const normalizeTime = (time) => {
  if (typeof time !== 'string') {
    return ''
  }

  return time.length === 5 ? `${time}:00` : time
}

const formatTimeForDisplay = (time) => {
  if (typeof time !== 'string') {
    return ''
  }

  return time.slice(0, 5)
}

const getTimeLabel = (time) => {
  if (typeof time === 'string') {
    return formatTimeForDisplay(time)
  }

  if (time?.startTime && time?.endTime) {
    return `${formatTimeForDisplay(time.startTime)} ~ ${formatTimeForDisplay(time.endTime)}`
  }

  return (
    formatTimeForDisplay(time?.time) ||
    formatTimeForDisplay(time?.startTime) ||
    time?.label ||
    '시간 정보 없음'
  )
}

const getTimeKey = (time) => {
  const startTime = getStartTime(time)
  const endTime = getEndTime(time)

  return `${startTime}-${endTime}`
}

const isReservedTime = (time) => {
  if (!time || typeof time !== 'object') {
    return false
  }

  return (
    time.available === false ||
    time.reserved === true ||
    time.isReserved === true ||
    time.status === 'RESERVED' ||
    time.status === 'UNAVAILABLE'
  )
}

const getStartTime = (time) => {
  if (typeof time === 'string') {
    return normalizeTime(time.includes('~') ? time.split('~')[0].trim() : time)
  }

  return normalizeTime(time?.startTime ?? time?.time ?? '')
}

const addOneHour = (time) => {
  const [hours, minutes, seconds = 0] = time.split(':').map(Number)

  if (!Number.isInteger(hours) || !Number.isInteger(minutes) || !Number.isInteger(seconds)) {
    return ''
  }

  const endHours = (hours + 1).toString().padStart(2, '0')
  const endMinutes = minutes.toString().padStart(2, '0')
  const endSeconds = seconds.toString().padStart(2, '0')

  return `${endHours}:${endMinutes}:${endSeconds}`
}

const getEndTime = (time) => {
  if (typeof time === 'string') {
    if (time.includes('~')) {
      return normalizeTime(time.split('~')[1].trim())
    }

    return addOneHour(normalizeTime(time))
  }

  return normalizeTime(time?.endTime ?? '') || addOneHour(getStartTime(time))
}

function RoomDetailPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [availableTimes, setAvailableTimes] = useState([])
  const [selectedTime, setSelectedTime] = useState(null)
  const [isRoomLoading, setIsRoomLoading] = useState(true)
  const [isTimesLoading, setIsTimesLoading] = useState(false)
  const [isCreatingReservation, setIsCreatingReservation] = useState(false)
  const [roomErrorMessage, setRoomErrorMessage] = useState('')
  const [timesErrorMessage, setTimesErrorMessage] = useState('')
  const [reservationErrorMessage, setReservationErrorMessage] = useState('')

  useEffect(() => {
    const fetchRoomDetail = async () => {
      try {
        const response = await getRoomDetail(roomId)
        setRoom(getRoomData(response.data))
      } catch {
        setRoomErrorMessage('스터디룸 정보를 불러오지 못했습니다.')
      } finally {
        setIsRoomLoading(false)
      }
    }

    fetchRoomDetail()
  }, [roomId])

  useEffect(() => {
    if (!selectedDate) {
      return
    }

    const fetchTimeSlots = async () => {
      setIsTimesLoading(true)
      setTimesErrorMessage('')
      setReservationErrorMessage('')
      setSelectedTime(null)

      try {
        const response = await getTimeSlots(roomId, { date: selectedDate })
        setAvailableTimes(getTimeItems(response.data))
      } catch {
        setAvailableTimes([])
        setTimesErrorMessage('예약 시간 정보를 불러오지 못했습니다.')
      } finally {
        setIsTimesLoading(false)
      }
    }

    fetchTimeSlots()
  }, [roomId, selectedDate])

  const handleDateChange = (event) => {
    setSelectedDate(event.target.value)
    setAvailableTimes([])
    setSelectedTime(null)
    setTimesErrorMessage('')
    setReservationErrorMessage('')
  }

  const handleTimeSelect = (time) => {
    setSelectedTime(time)
    setReservationErrorMessage('')
  }

  const handleCreateReservation = async () => {
    if (!localStorage.getItem('accessToken')) {
      navigate('/login')
      return
    }

    const startTime = getStartTime(selectedTime)
    const endTime = getEndTime(selectedTime)

    if (!selectedDate || !startTime || !endTime) {
      setReservationErrorMessage('예약 날짜와 시간을 선택해주세요.')
      return
    }

    setIsCreatingReservation(true)
    setReservationErrorMessage('')

    try {
      await createReservation({
        roomId: Number(roomId),
        reservationDate: selectedDate,
        startTime,
        endTime,
      })
      navigate('/my-reservations')
    } catch (error) {
      const message =
        error.response?.data?.message ??
        '예약에 실패했습니다. 선택한 시간을 다시 확인해주세요.'

      setReservationErrorMessage(message)
    } finally {
      setIsCreatingReservation(false)
    }
  }

  if (isRoomLoading) {
    return <p className="state-message">스터디룸 정보를 불러오는 중입니다.</p>
  }

  if (roomErrorMessage) {
    return <p className="state-message state-message--error">{roomErrorMessage}</p>
  }

  if (!room) {
    return <p className="state-message">스터디룸 정보가 없습니다.</p>
  }

  const capacity = room.capacity ?? room.maxCapacity
  return (
    <section className="room-detail-page">
      <div className="room-detail">
        <div className="room-detail__summary">
          <div className="page-header">
            <h1>{room.name ?? room.roomName ?? '이름 없는 스터디룸'}</h1>
            <p>{room.description ?? '등록된 설명이 없습니다.'}</p>
          </div>

          <dl className="room-detail__info">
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

        <aside className="reservation-panel">
          <h2>예약 시간 선택</h2>

          <label className="form-field" htmlFor="reservation-date">
            <span>날짜</span>
            <input
              id="reservation-date"
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
            />
          </label>

          <div className="time-section">
            {!selectedDate && (
              <p className="state-message state-message--compact">
                날짜를 선택하면 예약 가능한 시간이 표시됩니다.
              </p>
            )}

            {selectedDate && isTimesLoading && (
              <p className="state-message state-message--compact">
                예약 가능한 시간을 불러오는 중입니다.
              </p>
            )}

            {selectedDate && !isTimesLoading && timesErrorMessage && (
              <p className="state-message state-message--compact state-message--error">
                {timesErrorMessage}
              </p>
            )}

            {selectedDate &&
              !isTimesLoading &&
              !timesErrorMessage &&
              availableTimes.length === 0 && (
                <p className="state-message state-message--compact">
                  예약 가능한 시간이 없습니다.
                </p>
              )}

            {selectedDate &&
              !isTimesLoading &&
              !timesErrorMessage &&
              availableTimes.length > 0 && (
                <div className="time-button-grid">
                  {availableTimes.map((time, index) => {
                    const timeLabel = getTimeLabel(time)
                    const timeKey = getTimeKey(time)
                    const selectedTimeKey = selectedTime ? getTimeKey(selectedTime) : ''
                    const isReserved = isReservedTime(time)

                    return (
                      <button
                        className={
                          selectedTimeKey === timeKey
                            ? 'time-button time-button--selected'
                            : isReserved
                              ? 'time-button time-button--disabled'
                            : 'time-button'
                        }
                        key={`${timeKey}-${index}`}
                        type="button"
                        disabled={isReserved}
                        onClick={() => handleTimeSelect(time)}
                      >
                        {timeLabel}
                      </button>
                    )
                  })}
                </div>
              )}
          </div>

          {reservationErrorMessage && (
            <p className="form-error reservation-error">{reservationErrorMessage}</p>
          )}

          <button
            className="primary-button reservation-submit"
            type="button"
            onClick={handleCreateReservation}
            disabled={!selectedDate || !selectedTime || isCreatingReservation}
          >
            {isCreatingReservation ? '예약 중...' : '예약하기'}
          </button>
        </aside>
      </div>
    </section>
  )
}

export default RoomDetailPage
