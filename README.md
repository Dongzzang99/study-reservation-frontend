# Study Reservation Frontend

스터디룸 조회, 예약, 토스페이먼츠 결제, 내 예약 관리, 관리자 예약/채팅 관리를 제공하는 React 프론트엔드입니다.

## Tech Stack

- React 19
- Vite
- React Router
- Axios
- Toss Payments SDK

## 주요 기능

- 스터디룸 목록/상세 조회
- 날짜별 예약 시간대 조회
- 최대 2시간 연속 예약 선택
- 예약 생성 및 토스페이먼츠 결제
- 결제 성공/실패 redirect 처리
- PAYMENT_PENDING 예약 재결제
- 내 예약 조회, 예약 취소/환불 요청
- 로그인 상태 검증 및 401 자동 로그아웃
- 내 정보 조회
- 관리자 전용 방 관리
- 관리자 전용 예약 관리
- 관리자 문의 채팅 관리
- 사용자 우측 하단 문의 채팅

## 실행 방법

```bash
npm install
npm run dev
```

기본 개발 서버:

```text
http://localhost:5173
```

## 환경변수

프로젝트 루트에 `.env` 파일을 만들고 아래 값을 설정합니다.

```env
VITE_API_BASE_URL=https://studyroom-reservation-production-2072.up.railway.app/api
VITE_TOSS_CLIENT_KEY=토스_클라이언트_키
```

배포 플랫폼에도 같은 환경변수를 등록해야 합니다.

주의:

- `VITE_API_BASE_URL`은 `/api`까지 포함해야 합니다.
- 토스 시크릿 키는 프론트에 넣지 않습니다.
- `.env`는 커밋하지 않습니다.

## 주요 라우트

| 경로                     | 설명                       |
| ------------------------ | -------------------------- |
| `/rooms`                 | 스터디룸 메인/목록         |
| `/rooms/:roomId`         | 스터디룸 상세 및 시간 선택 |
| `/rooms/:roomId/payment` | 예약 결제 페이지           |
| `/payments/success`      | 토스 결제 성공 redirect    |
| `/payments/fail`         | 토스 결제 실패 redirect    |
| `/my-reservations`       | 내 예약                    |
| `/me`                    | 내 정보                    |
| `/admin/rooms`           | 관리자 방 관리             |
| `/admin/reservations`    | 관리자 예약 관리           |
| `/admin/chat`            | 관리자 문의 채팅           |

## 결제 흐름

1. 사용자가 시간대를 선택하고 결제 페이지로 이동합니다.
2. 프론트는 `POST /api/reservations/payment-preview`로 결제 금액을 조회합니다.
3. 결제 버튼 클릭 시 `POST /api/reservations`로 예약을 생성합니다.
4. 백엔드는 `PAYMENT_PENDING` 예약과 Toss 결제 정보를 반환합니다.
5. 프론트는 `payment.orderId`, `payment.orderName`, `payment.amount`로 Toss `requestPayment`를 호출합니다.
6. 성공 redirect 후 `/payments/success`에서 `POST /api/payments/toss/confirm`을 호출합니다.
7. confirm 성공 시 예약 상태가 `RESERVED`로 확정됩니다.

중복 confirm 방어:

- 같은 `orderId`는 `sessionStorage`에 저장해 중복 confirm 요청을 막습니다.
- React StrictMode에서 effect가 두 번 실행되어도 한 번만 confirm 요청을 보냅니다.
- 백엔드가 이미 승인된 결제 코드 `PAYMENT_004`를 반환하면 성공 처리합니다.

## 백엔드 연동 API

대표 API:

```text
POST /api/auth/login
POST /api/members/signup
GET  /api/members/me

GET  /api/rooms
GET  /api/rooms/{roomId}
GET  /api/rooms/{roomId}/time-slots?date=yyyy-MM-dd

POST /api/reservations/payment-preview
POST /api/reservations
POST /api/reservations/{reservationId}/payment-retry
GET  /api/reservations/me
PATCH /api/reservations/{reservationId}/cancel

POST /api/payments/toss/confirm

GET    /api/admin/reservations
POST   /api/admin/rooms
PATCH  /api/admin/rooms/{roomId}
DELETE /api/admin/rooms/{roomId}

POST  /api/chat/rooms
GET   /api/chat/rooms/{chatRoomId}/messages
POST  /api/chat/rooms/{chatRoomId}/messages
GET   /api/admin/chat/rooms
PATCH /api/admin/chat/rooms/{chatRoomId}/close
```
