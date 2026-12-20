"use client";

import { useState } from "react";
import { Check, MapPin, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useShopStore } from "@/store/useShopStore";
import type { Address } from "@/types/shop";

export function AddressSection() {
  const addresses = useShopStore((s) => s.addresses);
  const selectedAddressId = useShopStore((s) => s.selectedAddressId);
  const selectAddress = useShopStore((s) => s.selectAddress);
  const addAddress = useShopStore((s) => s.addAddress);

  const [isChanging, setIsChanging] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [label, setLabel] = useState<Address["label"]>("Home");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  const activeAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanPin = pincode.replace(/\D/g, "");

    if (
      !fullName.trim() ||
      !line1.trim() ||
      !city.trim() ||
      !stateName.trim()
    ) {
      setFormError("Please fill in all required address fields.");
      return;
    }
    if (cleanPhone.length < 10) {
      setFormError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (cleanPin.length !== 6) {
      setFormError("Enter a valid 6-digit pincode.");
      return;
    }

    addAddress({
      label,
      fullName: fullName.trim(),
      phone: `+91 ${cleanPhone.slice(-10)}`,
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      state: stateName.trim(),
      pincode: cleanPin,
    });

    setFormError(null);
    setIsAdding(false);
    setIsChanging(false);
    setFullName("");
    setPhone("");
    setLine1("");
    setLine2("");
    setCity("");
    setStateName("");
    setPincode("");
  };

  return (
    <section
      aria-label="Delivery address"
      className="rounded-2xl border border-border bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-crimson" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink">
            Delivery Address
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setIsChanging((v) => !v);
              setIsAdding(false);
            }}
            className="h-8 border-border bg-canvas px-3 text-xs font-bold text-ink hover:bg-secondary"
          >
            {isChanging ? "Done" : "Change"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setIsAdding((v) => !v);
              setIsChanging(false);
            }}
            className="h-8 gap-1 border-border bg-canvas px-3 text-xs font-bold text-ink hover:bg-secondary"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add New</span>
          </Button>
        </div>
      </div>

      {activeAddress && !isChanging && !isAdding && (
        <div className="mt-4 rounded-xl border border-border bg-canvas p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-ink px-2 py-0.5 text-[11px] font-bold text-surface">
              {activeAddress.label}
            </span>
            <p className="text-sm font-bold text-ink">
              {activeAddress.fullName}
            </p>
            <span className="text-xs font-medium text-muted-ink">
              {activeAddress.phone}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-ink sm:text-sm">
            {activeAddress.line1}
            {activeAddress.line2 ? `, ${activeAddress.line2}` : ""},{" "}
            {activeAddress.city}, {activeAddress.state} –{" "}
            <strong className="text-ink">{activeAddress.pincode}</strong>
          </p>
        </div>
      )}

      {isChanging && !isAdding && (
        <div
          role="radiogroup"
          aria-label="Choose a saved delivery address"
          className="mt-4 space-y-2.5"
        >
          {addresses.map((addr) => {
            const isSelected = addr.id === activeAddress?.id;
            return (
              <button
                key={addr.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  selectAddress(addr.id);
                  setIsChanging(false);
                }}
                className={`flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-ink bg-canvas"
                    : "border-border bg-surface hover:border-ink/40"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-ink px-2 py-0.5 text-[11px] font-bold text-surface">
                      {addr.label}
                    </span>
                    <span className="text-sm font-bold text-ink">
                      {addr.fullName}
                    </span>
                    <span className="text-xs text-muted-ink">{addr.phone}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-ink">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                    {addr.state} – {addr.pincode}
                  </p>
                </div>
                {isSelected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-crimson"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {isAdding && (
        <form onSubmit={handleSaveAddress} className="mt-4 space-y-3">
          <div className="flex gap-2">
            {(["Home", "Work", "Other"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setLabel(type)}
                className={`h-8 rounded-full border px-3.5 text-xs font-bold ${
                  label === type
                    ? "border-ink bg-ink text-surface"
                    : "border-border bg-canvas text-ink"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="addr-name"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Full Name *
              </label>
              <Input
                id="addr-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rohan Sharma"
                className="h-10 bg-canvas"
              />
            </div>
            <div>
              <label
                htmlFor="addr-phone"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Mobile Number *
              </label>
              <Input
                id="addr-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9820451290"
                className="h-10 bg-canvas"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="addr-line1"
              className="mb-1 block text-xs font-semibold text-ink"
            >
              Flat / House No., Building, Street *
            </label>
            <Input
              id="addr-line1"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="214, Skyline Residency, Linking Road"
              className="h-10 bg-canvas"
            />
          </div>

          <div>
            <label
              htmlFor="addr-line2"
              className="mb-1 block text-xs font-semibold text-ink"
            >
              Landmark (optional)
            </label>
            <Input
              id="addr-line2"
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              placeholder="Near Metro Station"
              className="h-10 bg-canvas"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="addr-city"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                City *
              </label>
              <Input
                id="addr-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="h-10 bg-canvas"
              />
            </div>
            <div>
              <label
                htmlFor="addr-state"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                State *
              </label>
              <Input
                id="addr-state"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Karnataka"
                className="h-10 bg-canvas"
              />
            </div>
            <div>
              <label
                htmlFor="addr-pin"
                className="mb-1 block text-xs font-semibold text-ink"
              >
                Pincode *
              </label>
              <Input
                id="addr-pin"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="560038"
                className="h-10 bg-canvas font-mono"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-crimson">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Button
              type="submit"
              className="h-10 bg-ink px-5 text-xs font-bold text-surface hover:bg-ink/90"
            >
              Save & Deliver Here
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsAdding(false);
                setFormError(null);
              }}
              className="h-10 text-xs font-semibold text-muted-ink"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
