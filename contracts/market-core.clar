;; YieldCast Phase 1 — Core Binary Market MVP

;; Error constants
(define-constant ERR-NOT-FOUND (err u100))
(define-constant ERR-ALREADY-EXISTS (err u101))
(define-constant ERR-INVALID-PARAMS (err u102))
(define-constant ERR-MARKET-CLOSED (err u103))
(define-constant ERR-NOT-AUTHORIZED (err u104))
(define-constant ERR-NOT-RESOLVED (err u105))
(define-constant ERR-ALREADY-CLAIMED (err u106))
(define-constant ERR-NO-WINNINGS (err u107))
(define-constant MIN-BET u1000000) ;; 1 STX minimum bet

;; Data maps
(define-map markets
  { market-id: uint }
  {
    creator: principal,
    description: (string-utf8 256),
    end-block-height: uint,
    total-yes: uint,
    total-no: uint,
    resolved: bool,
    winning-outcome: (optional bool)
  }
)

(define-map user-bets
  { market-id: uint, user: principal, outcome: bool }
  { amount: uint, claimed: bool }
)

;; Data vars
(define-data-var market-id-counter uint u0)

;; @param description (string-utf8 256) - Market description
;; @param end-block-height (uint) - Block height when market closes
;; @returns (ok uint) - New market id
(define-public (create-market (description (string-utf8 256)) (end-block-height uint))
  (begin
    (if (<= end-block-height (+ block-height u10))
      ERR-INVALID-PARAMS
      (if (is-eq (len description) u0)
        ERR-INVALID-PARAMS
        (let ((new-id (+ (var-get market-id-counter) u1)))
          (var-set market-id-counter new-id)
          (map-set markets {market-id: new-id}
            {
              creator: tx-sender,
              description: description,
              end-block-height: end-block-height,
              total-yes: u0,
              total-no: u0,
              resolved: false,
              winning-outcome: none
            }
          )
          (ok new-id)
        )
      )
    )
  )
)

;; @param market-id (uint) - Market id
;; @param outcome (bool) - YES (true) or NO (false)
;; @param amount (uint) - Amount in micro-STX
;; @returns (ok bool) - True if bet placed
(define-public (place-bet (market-id uint) (outcome bool) (amount uint))
  (let ((market (map-get? markets {market-id: market-id})))
    (if (is-none market)
      ERR-NOT-FOUND
      (let ((m (unwrap! market ERR-NOT-FOUND)))
        (if (or (>= block-height (get end-block-height m)) (get resolved m))
          ERR-MARKET-CLOSED
          (if (< amount MIN-BET)
            ERR-INVALID-PARAMS
            (let (
              (user-key {market-id: market-id, user: tx-sender, outcome: outcome})
              (opp-key {market-id: market-id, user: tx-sender, outcome: (not outcome)})
              (existing (map-get? user-bets user-key))
              (opp-bet (map-get? user-bets opp-key))
            )
              (if (is-some opp-bet)
                ERR-INVALID-PARAMS
                (let ((transfer-ok (stx-transfer? amount tx-sender (as-contract tx-sender))))
                  (if (is-err transfer-ok)
                    transfer-ok
                    (begin
                      (if outcome
                        (map-set markets {market-id: market-id} (merge m {total-yes: (+ (get total-yes m) amount)}))
                        (map-set markets {market-id: market-id} (merge m {total-no: (+ (get total-no m) amount)}))
                      )
                      (if (is-some existing)
                        (let ((bet (unwrap! existing ERR-NOT-FOUND)))
                          (map-set user-bets user-key {amount: (+ (get amount bet) amount), claimed: (get claimed bet)})
                        )
                        (map-set user-bets user-key {amount: amount, claimed: false})
                      )
                      (ok true)
                    )
                  )
                )
              )
            )
          )
        )
      )
    )
  )
)

;; @param market-id (uint) - Market id
;; @returns (ok (optional bool)) - Winning outcome
(define-public (resolve-market (market-id uint))
  (let ((market (map-get? markets {market-id: market-id})))
    (if (is-none market)
      ERR-NOT-FOUND
      (let ((m (unwrap! market ERR-NOT-FOUND)))
        (if (< block-height (get end-block-height m))
          ERR-MARKET-CLOSED
          (if (get resolved m)
            ERR-NOT-RESOLVED
            (let (
              (yes (get total-yes m))
              (no (get total-no m))
            )
              (if (and (= yes u0) (= no u0))
                ERR-INVALID-PARAMS
                (let ((winner (if (>= yes no) true false)))
                  (map-set markets {market-id: market-id} (merge m {resolved: true, winning-outcome: (some winner)}))
                  (ok (some winner))
                )
              )
            )
          )
        )
      )
    )
  )
)

;; @param market-id (uint) - Market id
;; @returns (ok uint) - Payout in micro-STX
(define-public (claim-winnings (market-id uint))
  (let ((market (map-get? markets {market-id: market-id})))
    (if (is-none market)
      ERR-NOT-FOUND
      (let ((m (unwrap! market ERR-NOT-FOUND)))
        (if (or (not (get resolved m)) (is-none (get winning-outcome m)))
          ERR-NOT-RESOLVED
          (let (
            (winner (unwrap-panic (get winning-outcome m)))
            (user-key {market-id: market-id, user: tx-sender, outcome: winner})
            (bet (map-get? user-bets user-key))
          )
            (if (is-none bet)
              ERR-NO-WINNINGS
              (let ((b (unwrap! bet ERR-NO-WINNINGS)))
                (if (get claimed b)
                  ERR-ALREADY-CLAIMED
                  (let (
                    (total-pool (+ (get total-yes m) (get total-no m)))
                    (winning-pool (if winner (get total-yes m) (get total-no m)))
                    (user-stake (get amount b))
                    (payout (if (= winning-pool u0) u0 (div (* user-stake total-pool) winning-pool)))
                  )
                    (map-set user-bets user-key (merge b {claimed: true}))
                    (stx-transfer? payout (as-contract tx-sender) tx-sender)
                    (ok payout)
                  )
                )
              )
            )
          )
        )
      )
    )
  )
)

;; @param market-id (uint) - Market id
;; @returns (optional market-struct)
(define-read-only (get-market (market-id uint))
  (map-get? markets {market-id: market-id})
)

;; @param market-id (uint) - Market id
;; @param user (principal) - User principal
;; @param outcome (bool) - YES/NO
;; @returns (optional bet-struct)
(define-read-only (get-user-bet (market-id uint) (user principal) (outcome bool))
  (map-get? user-bets {market-id: market-id, user: user, outcome: outcome})
)

;; @returns uint - Current market id counter
(define-read-only (get-market-count)
  (var-get market-id-counter)
)
