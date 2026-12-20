"use client";

import { useEffect, useState } from "react";
import {
  Banknote,
  Building2,
  CreditCard,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ALL_BANKS, POPULAR_BANKS, SAVED_CARDS } from "@/data/addresses";
import {
  COD_MAX_AMOUNT,
  detectCardNetwork,
  formatCardNumber,
  formatINR,
  validateCardExpiry,
  validateUpiId,
} from "@/lib/pricing";
import { useShopStore } from "@/store/useShopStore";
import type { PaymentMethodType } from "@/types/shop";

export interface PaymentValidationState {
  valid: boolean;
  method: PaymentMethodType;
  summary: string;
  shouldSimulateFail: boolean;
}

interface PaymentSectionProps {
  amountPayable: number;
  onValidationChange: (state: PaymentValidationState) => void;
}

const UPI_APPS = ["Google Pay", "PhonePe", "Paytm"] as const;

export function PaymentSection({
  amountPayable,
  onValidationChange,
}: PaymentSectionProps) {
  const lastPaymentMethod = useShopStore((s) => s.lastPaymentMethod);
  const setLastPaymentMethod = useShopStore((s) => s.setLastPaymentMethod);

  const codAllowed = amountPayable > 0 && amountPayable < COD_MAX_AMOUNT;

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>(
    lastPaymentMethod === "cod" && !codAllowed ? "upi" : lastPaymentMethod,
  );
  const method: PaymentMethodType =
    selectedMethod === "cod" && !codAllowed ? "upi" : selectedMethod;

  // UPI state
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>("Google Pay");
  const [upiId, setUpiId] = useState("");

  // Card state
  const [selectedSavedCardId, setSelectedSavedCardId] = useState<string>(
    SAVED_CARDS[0]?.id ?? "new",
  );
  const [savedCardCvv, setSavedCardCvv] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("");

  // Net Banking state
  const [selectedBank, setSelectedBank] = useState<string>("HDFC Bank");

  const cardDigits = cardNumber.replace(/\D/g, "");
  const detectedNetwork = detectCardNetwork(cardDigits);

  useEffect(() => {
    let valid = false;
    let summary = "";
    let shouldSimulateFail = false;

    if (method === "upi") {
      const trimmed = upiId.trim();
      valid = validateUpiId(trimmed);
      shouldSimulateFail = trimmed.toLowerCase() === "fail@upi";
      summary = `UPI · ${selectedUpiApp} (${trimmed})`;
    } else if (method === "card") {
      if (selectedSavedCardId !== "new") {
        const saved = SAVED_CARDS.find((c) => c.id === selectedSavedCardId);
        valid = Boolean(saved) && /^\d{3,4}$/.test(savedCardCvv.trim());
        summary = saved ? `${saved.network} •••• ${saved.last4}` : "Saved Card";
      } else {
        const validNum = cardDigits.length >= 13 && cardDigits.length <= 16;
        const validExp = validateCardExpiry(cardExpiry);
        const validCvv = /^\d{3,4}$/.test(cardCvv.trim());
        const validName = cardHolder.trim().length >= 2;
        valid = validNum && validExp && validCvv && validName;
        const networkLabel =
          detectedNetwork === "Unknown" ? "Card" : detectedNetwork;
        summary = `${networkLabel} •••• ${cardDigits.slice(-4)}`;
      }
    } else if (method === "netbanking") {
      valid = selectedBank.trim().length > 0;
      summary = `Net Banking · ${selectedBank}`;
    } else if (method === "cod") {
      valid = codAllowed;
      summary = "Cash on Delivery";
    }

    onValidationChange({ valid, method, summary, shouldSimulateFail });
  }, [
    method,
    upiId,
    selectedUpiApp,
    selectedSavedCardId,
    savedCardCvv,
    cardDigits,
    cardExpiry,
    cardCvv,
    cardHolder,
    detectedNetwork,
    selectedBank,
    codAllowed,
    onValidationChange,
  ]);

  const handleMethodSelect = (next: PaymentMethodType) => {
    if (next === "cod" && !codAllowed) return;
    setSelectedMethod(next);
    setLastPaymentMethod(next);
  };

  const upiInvalid = upiId.trim().length > 0 && !validateUpiId(upiId);
  const expiryInvalid =
    cardExpiry.trim().length === 5 && !validateCardExpiry(cardExpiry);

  return (
    <section
      aria-label="Payment methods"
      className="rounded-2xl border border-border bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-crimson" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink">
            Payment Method
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-ink">
          <ShieldCheck
            className="h-3.5 w-3.5 text-emerald-700"
            aria-hidden="true"
          />
          Mocked payment · No real card data stored
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Choose payment method"
        className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {[
          { id: "upi" as const, label: "UPI", icon: Smartphone },
          { id: "card" as const, label: "Card", icon: CreditCard },
          { id: "netbanking" as const, label: "Net Banking", icon: Building2 },
          { id: "cod" as const, label: "Cash on Delivery", icon: Banknote },
        ].map(({ id, label, icon: Icon }) => {
          const isActive = method === id;
          const isDisabled = id === "cod" && !codAllowed;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={isDisabled}
              onClick={() => handleMethodSelect(id)}
              className={`flex h-12 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors ${
                isActive
                  ? "border-ink bg-ink text-surface"
                  : "border-border bg-canvas text-ink hover:border-ink/40"
              } disabled:cursor-not-allowed disabled:opacity-45`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {!codAllowed && (
        <p className="mt-2.5 text-xs font-medium text-muted-ink">
          Cash on Delivery is available only for orders under{" "}
          <strong className="text-ink">{formatINR(COD_MAX_AMOUNT)}</strong>.
        </p>
      )}

      {method === "upi" && (
        <div className="mt-5 space-y-4 rounded-xl border border-border bg-canvas p-4">
          <div>
            <p className="mb-2 text-xs font-bold text-ink">Choose UPI App</p>
            <div className="flex flex-wrap gap-2">
              {UPI_APPS.map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={() => setSelectedUpiApp(app)}
                  className={`h-9 rounded-full border px-4 text-xs font-bold transition-colors ${
                    selectedUpiApp === app
                      ? "border-crimson bg-crimson text-crimson-foreground"
                      : "border-border bg-surface text-ink hover:border-ink/40"
                  }`}
                >
                  {app}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="upi-id-input"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              UPI ID *
            </label>
            <Input
              id="upi-id-input"
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="yourname@okicici"
              aria-invalid={upiInvalid}
              className="h-11 bg-surface font-mono text-sm"
            />
            {upiInvalid ? (
              <p
                role="alert"
                className="mt-1.5 text-xs font-semibold text-crimson"
              >
                Enter a valid UPI ID (e.g. aarav@okaxis).
              </p>
            ) : (
              <p className="mt-1.5 text-[11px] text-muted-ink">
                Use any valid format like{" "}
                <span className="font-mono">name@okhdfc</span>, or{" "}
                <span className="font-mono font-semibold text-ink">
                  fail@upi
                </span>{" "}
                to test the failure retry path.
              </p>
            )}
          </div>
        </div>
      )}

      {method === "card" && (
        <div className="mt-5 space-y-4 rounded-xl border border-border bg-canvas p-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-ink">Saved Cards</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAVED_CARDS.map((card) => {
                const isSelected = selectedSavedCardId === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedSavedCardId(card.id)}
                    className={`flex items-center justify-between rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-ink bg-surface"
                        : "border-border bg-surface/60 hover:border-ink/40"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-ink">
                        {card.network} •••• {card.last4}
                      </p>
                      <p className="text-[11px] text-muted-ink">
                        Expires {card.expiry}
                      </p>
                    </div>
                    <span
                      className={`h-3.5 w-3.5 rounded-full border ${
                        isSelected
                          ? "border-4 border-crimson bg-surface"
                          : "border-muted-ink/40"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {selectedSavedCardId !== "new" && (
              <div className="pt-2">
                <label
                  htmlFor="saved-card-cvv"
                  className="mb-1 block text-xs font-bold text-ink"
                >
                  Enter CVV for selected card *
                </label>
                <Input
                  id="saved-card-cvv"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={savedCardCvv}
                  onChange={(e) =>
                    setSavedCardCvv(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="•••"
                  className="h-10 w-32 bg-surface font-mono"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedSavedCardId("new")}
              className={`mt-1 inline-flex text-xs font-bold underline-offset-4 hover:underline ${
                selectedSavedCardId === "new" ? "text-crimson" : "text-ink"
              }`}
            >
              + Pay with a new Debit / Credit Card
            </button>
          </div>

          {selectedSavedCardId === "new" && (
            <div className="space-y-3 border-t border-border pt-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="card-number"
                    className="text-xs font-bold text-ink"
                  >
                    Card Number *
                  </label>
                  {detectedNetwork !== "Unknown" && (
                    <span className="rounded bg-ink px-2 py-0.5 text-[10px] font-bold text-surface">
                      {detectedNetwork}
                    </span>
                  )}
                </div>
                <Input
                  id="card-number"
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(formatCardNumber(e.target.value))
                  }
                  placeholder="4242 4242 4242 4242"
                  className="h-11 bg-surface font-mono text-sm"
                />
                <p className="mt-1 text-[11px] text-muted-ink">
                  Start with 4 (Visa), 5 (Mastercard), or 60/81 (RuPay).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="card-expiry"
                    className="mb-1 block text-xs font-bold text-ink"
                  >
                    Expiry (MM/YY) *
                  </label>
                  <Input
                    id="card-expiry"
                    inputMode="numeric"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => {
                      const digits = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 4);
                      const formatted =
                        digits.length > 2
                          ? `${digits.slice(0, 2)}/${digits.slice(2)}`
                          : digits;
                      setCardExpiry(formatted);
                    }}
                    placeholder="09/28"
                    aria-invalid={expiryInvalid}
                    className="h-10 bg-surface font-mono"
                  />
                  {expiryInvalid && (
                    <p className="mt-1 text-[11px] font-semibold text-crimson">
                      Enter a valid future MM/YY.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="card-cvv"
                    className="mb-1 block text-xs font-bold text-ink"
                  >
                    CVV *
                  </label>
                  <Input
                    id="card-cvv"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) =>
                      setCardCvv(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="123"
                    className="h-10 bg-surface font-mono"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="card-holder"
                  className="mb-1 block text-xs font-bold text-ink"
                >
                  Name on Card *
                </label>
                <Input
                  id="card-holder"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="AARAV MEHTA"
                  className="h-10 bg-surface"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {method === "netbanking" && (
        <div className="mt-5 space-y-4 rounded-xl border border-border bg-canvas p-4">
          <div>
            <p className="mb-2 text-xs font-bold text-ink">Popular Banks</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {POPULAR_BANKS.map((bank) => {
                const isSelected = selectedBank === bank.name;
                return (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => setSelectedBank(bank.name)}
                    className={`h-10 rounded-lg border px-3 text-xs font-bold transition-colors ${
                      isSelected
                        ? "border-ink bg-ink text-surface"
                        : "border-border bg-surface text-ink hover:border-ink/40"
                    }`}
                  >
                    {bank.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="bank-select"
              className="mb-1.5 block text-xs font-bold text-ink"
            >
              Or choose from all banks
            </label>
            <select
              id="bank-select"
              value={selectedBank}
              onChange={(e) => setSelectedBank(e.target.value)}
              className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm font-semibold text-ink"
            >
              {ALL_BANKS.map((bankName) => (
                <option key={bankName} value={bankName}>
                  {bankName}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {method === "cod" && (
        <div className="mt-5 rounded-xl border border-border bg-canvas p-4">
          <p className="text-sm font-bold text-ink">
            Pay with cash or UPI QR at your doorstep
          </p>
          <p className="mt-1 text-xs text-muted-ink">
            Eligible for orders under {formatINR(COD_MAX_AMOUNT)}. Please keep
            exact change or scan the courier&apos;s UPI QR upon delivery.
          </p>
        </div>
      )}
    </section>
  );
}
