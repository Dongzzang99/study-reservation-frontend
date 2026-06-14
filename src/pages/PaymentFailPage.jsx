import { Link, useSearchParams } from 'react-router-dom'

function PaymentFailPage() {
  const [searchParams] = useSearchParams()
  const reservationId = searchParams.get('reservationId')
  const code = searchParams.get('code')
  const message = searchParams.get('message')

  return (
    <section className="payment-result-page">
      <div className="payment-result-panel payment-result-panel--error">
        <h1>결제가 완료되지 않았습니다</h1>
        <p>
          예약은 결제 대기 상태로 남아 있습니다. 다시 결제하거나 예약을 취소할 수
          있습니다.
        </p>

        <dl className="payment-result-list">
          <div>
            <dt>예약 번호</dt>
            <dd>{reservationId ?? '예약 번호 없음'}</dd>
          </div>
          <div>
            <dt>실패 코드</dt>
            <dd>{code ?? '코드 없음'}</dd>
          </div>
          <div>
            <dt>실패 메시지</dt>
            <dd>{message ?? '결제 실패 메시지가 없습니다.'}</dd>
          </div>
        </dl>

        <Link className="secondary-button" to="/my-reservations">
          내 예약으로 이동
        </Link>
      </div>
    </section>
  )
}

export default PaymentFailPage
