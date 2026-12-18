# Repository instructions
- This is a standalone PLN guestbook. Never couple it to Maestro-Chess.
- Read README.md before architecture changes.
- Never commit secrets or real visitor data.
- Encrypt NIK; never log or expose full NIK in list responses.
- Every guard query and mutation must be scoped to the assigned location on the server.
- Card assignment/return must be transactional; one physical card has at most one active visit.
- Complete a visit only after a guard confirms physical receipt of the card.
- QR identifies the configured location but is not proof of physical presence.
- Add tests for behavior changes. Never merge/deploy production without explicit approval.