# API Booking Lapangan

Backend Express, Sequelize, PostgreSQL: auth (access + refresh token), role admin/user, CRUDS 5 fitur, Swagger, chatbot.

## Menjalankan
1. `npm install`
3. `npm run db:setup`, lalu `npm start`.
4. Swagger: `/api-docs`. Chatbot: `/chat` (butuh `GEMINI_API_KEY` dari Google AI Studio).

## Relasi
Venue 1-N Court 1-N Schedule 1-N Booking N-1 User; User 1-N Review N-1 Court.

## Hak akses
| Fitur | User | Admin |
|---|---|---|
| Venue, Court, Schedule | lihat | CRUD |
| Booking | milik sendiri, hanya bisa membatalkan | semua |
| Review | lihat semua, ubah milik sendiri | semua |

## Deploy (Supabase + Vercel)
1. Ambil connection string **transaction pooler** Supabase, pasang di `.env` lokal dengan `DB_SSL=true`, jalankan `npm run db:setup`.
2. Push ke GitHub, import di Vercel, isi semua environment variable.

## Progress mingguan
- Minggu 1: setup, uji coba API dan chatbot di lokal, commit kode backend per bagian.

## Dokumen
- ERD:https://docs.google.com/document/d/10SJHSYWwSeyusafQMSI7ZzlcvvFphw8P26wIlTKeI-w/edit?usp=sharing
- Use Case:https://docs.google.com/document/d/1AvCIpzlbHLNgs7ZQgnL0nM5BHcFDE78rW1Av5RvQTb0/edit?usp=sharing
- SRS: LINK_SRS:https://docs.google.com/document/d/1RpuANaOvRzec9nKt5WB5k687u5t3hWwh/edit?usp=sharing&ouid=105278706383681017639&rtpof=true&sd=true