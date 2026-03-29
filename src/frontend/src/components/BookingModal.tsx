import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { type Lang, t } from "../translations";

export interface BookableService {
  nameKey: string;
  price: number | null;
  icon: string;
  requiresAddress?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  service: BookableService | null;
  lang: Lang;
}

const WHATSAPP_NUMBER = "917759067416";

export default function BookingModal({ open, onClose, service, lang }: Props) {
  const tr = t[lang];
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [pujaDate, setPujaDate] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const isFree = service?.price === null;

  const serviceName = service
    ? (tr[service.nameKey as keyof typeof tr] ?? service.nameKey)
    : "";

  const resetForm = () => {
    setStep(1);
    setName("");
    setMobile("");
    setPujaDate("");
    setAddress("");
    setErrors({});
    setCopied(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = tr.nameRequired;
    if (!/^[0-9]{10}$/.test(mobile)) errs.mobile = tr.mobileRequired;
    if (!pujaDate) errs.pujaDate = tr.dateRequired;
    if (service?.requiresAddress && !address.trim())
      errs.address = tr.addressRequired;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleStep1Submit = () => {
    if (validateStep1()) {
      // Free services skip payment step
      setStep(isFree ? 3 : 2);
    }
  };

  const copyUpi = () => {
    navigator.clipboard
      .writeText("20260231033452-iservuqrsbrp@cbin")
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  const buildWhatsAppUrl = () => {
    const amountText = isFree
      ? lang === "hi"
        ? "निःशुल्क"
        : "Free"
      : `₹${service?.price}`;
    const msg =
      lang === "hi"
        ? `नमस्ते! मैंने बुकिंग कर ली है।%0A%0A📌 सेवा: ${serviceName}%0A👤 नाम: ${name}%0A📅 तारीख: ${pujaDate}%0A📞 मोबाइल: ${mobile}%0A💰 शुल्क: ${amountText}%0A%0Aकृपया बुकिंग की पुष्टि करें। 🙏`
        : `Namaste! I have completed the booking.%0A%0A📌 Service: ${serviceName}%0A👤 Name: ${name}%0A📅 Date: ${pujaDate}%0A📞 Mobile: ${mobile}%0A💰 Amount: ${amountText}%0A%0APlease confirm my booking. 🙏`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
  };

  const totalSteps = isFree ? 2 : 3;
  const allStepLabels = [
    { key: "s1", label: tr.step1 },
    { key: "s2", label: tr.step2 },
    { key: "s3", label: tr.step2 },
  ];
  const displayStep = step === 3 ? (isFree ? 2 : 3) : step;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        className="max-w-md w-full p-0 overflow-hidden"
        data-ocid="booking.dialog"
      >
        {/* Header */}
        <div className="booking-header text-white px-6 pt-6 pb-4">
          <DialogHeader>
            <DialogTitle className="text-white font-serif text-xl">
              🪔 {tr.bookingTitle}
            </DialogTitle>
          </DialogHeader>
          {service && (
            <p className="text-white/80 text-sm mt-1">
              {serviceName} —{" "}
              <span className="font-bold text-yellow-200">
                {isFree
                  ? lang === "hi"
                    ? "निःशुल्क"
                    : "Free"
                  : `₹${service.price}`}
              </span>
            </p>
          )}

          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-4">
            {allStepLabels.slice(0, totalSteps).map(({ key, label }, i) => (
              <div key={key} className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    displayStep > i + 1
                      ? "bg-emerald-400 text-white"
                      : displayStep === i + 1
                        ? "bg-white text-[#1a3a5c]"
                        : "bg-white/30 text-white/60"
                  }`}
                >
                  {displayStep > i + 1 ? "✓" : i + 1}
                </div>
                <span
                  className={`text-xs ${
                    displayStep === i + 1
                      ? "text-white font-semibold"
                      : "text-white/60"
                  }`}
                >
                  {label}
                </span>
                {i < totalSteps - 1 && <div className="w-8 h-px bg-white/30" />}
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="booking-name">{tr.yourName}</Label>
                  <Input
                    id="booking-name"
                    data-ocid="booking.name.input"
                    placeholder={lang === "hi" ? "पूरा नाम" : "Full name"}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errors.name && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="booking.name.error_state"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="booking-mobile">{tr.mobileNumber}</Label>
                  <Input
                    id="booking-mobile"
                    data-ocid="booking.mobile.input"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit number"
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/\D/g, ""))
                    }
                    className={errors.mobile ? "border-destructive" : ""}
                  />
                  {errors.mobile && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="booking.mobile.error_state"
                    >
                      {errors.mobile}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="booking-date">{tr.pujaDate}</Label>
                  <Input
                    id="booking-date"
                    data-ocid="booking.date.input"
                    type="date"
                    value={pujaDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setPujaDate(e.target.value)}
                    className={errors.pujaDate ? "border-destructive" : ""}
                  />
                  {errors.pujaDate && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="booking.date.error_state"
                    >
                      {errors.pujaDate}
                    </p>
                  )}
                </div>

                {service?.requiresAddress && (
                  <div className="space-y-1.5">
                    <Label htmlFor="booking-address">{tr.addressLabel}</Label>
                    <textarea
                      id="booking-address"
                      data-ocid="booking.address.input"
                      placeholder={
                        lang === "hi" ? "पूरा पता लिखें" : "Enter full address"
                      }
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      rows={3}
                      className={`flex min-h-[80px] w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none ${errors.address ? "border-destructive" : "border-input"}`}
                    />
                    {errors.address && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="booking.address.error_state"
                      >
                        {errors.address}
                      </p>
                    )}
                  </div>
                )}

                <Button
                  data-ocid="booking.proceed.primary_button"
                  className="w-full booking-btn text-white border-0 font-semibold"
                  onClick={handleStep1Submit}
                >
                  {isFree
                    ? lang === "hi"
                      ? "बुकिंग करें 🙏"
                      : "Book Now 🙏"
                    : `${tr.proceedToPayment} →`}
                </Button>
              </motion.div>
            )}

            {step === 2 && !isFree && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Amount */}
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-center">
                  <p className="text-sm font-semibold text-blue-700 mb-1">
                    {tr.amountToPay}
                  </p>
                  <p className="text-3xl font-bold text-[#1a3a5c]">
                    ₹{service?.price}
                  </p>
                </div>

                <p className="text-sm text-center text-muted-foreground font-medium">
                  {tr.paymentInstructions}
                </p>

                {/* QR Code */}
                <div className="flex justify-center">
                  <img
                    src="/assets/uploads/img20260327164955-019d2fbc-e3b6-7449-a3c0-b810b9eed941-1.jpg"
                    alt="UPI QR Code"
                    className="w-52 h-52 object-contain rounded-xl border-2 border-blue-200 shadow-md"
                  />
                </div>

                {/* UPI ID */}
                <div className="rounded-lg bg-muted px-3 py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{tr.upiId}</p>
                    <p className="text-sm font-mono font-semibold text-foreground select-all">
                      20260231033452-iservuqrsbrp@cbin
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={copyUpi}
                    className="p-1.5 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                    title="Copy UPI ID"
                  >
                    {copied ? (
                      <CheckCircle2 size={16} className="text-green-500" />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>

                {/* Booking summary */}
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.bookingService}:
                    </span>
                    <span className="font-medium">{serviceName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.bookingName}:
                    </span>
                    <span className="font-medium">{name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.bookingDate}:
                    </span>
                    <span className="font-medium">{pujaDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.mobileNumber}:
                    </span>
                    <span className="font-medium">{mobile}</span>
                  </div>
                </div>

                <Button
                  data-ocid="booking.confirm.primary_button"
                  className="w-full booking-btn-success text-white border-0 font-semibold text-base py-5"
                  onClick={() => setStep(3)}
                >
                  ✅ {tr.iPaid}
                </Button>

                <button
                  type="button"
                  data-ocid="booking.back.button"
                  onClick={() => setStep(1)}
                  className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
                >
                  ← {tr.back ?? "Back"}
                </button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="text-center space-y-4 py-2"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={36} className="text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1a3a5c]">
                    {tr.bookingConfirmed}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {tr.bookingThankYou}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-left space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.bookingService}:
                    </span>
                    <span className="font-semibold text-[#1a3a5c]">
                      {serviceName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.bookingName}:
                    </span>
                    <span className="font-semibold">{name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.bookingDate}:
                    </span>
                    <span className="font-semibold">{pujaDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.mobileNumber}:
                    </span>
                    <span className="font-semibold">{mobile}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {tr.amountToPay}:
                    </span>
                    <span
                      className={`font-semibold ${isFree ? "text-green-600" : "text-emerald-700"}`}
                    >
                      {isFree
                        ? lang === "hi"
                          ? "निःशुल्क"
                          : "Free"
                        : `₹${service?.price}`}
                    </span>
                  </div>
                </div>

                {/* WhatsApp Button */}
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#1ebe5a] text-white font-semibold rounded-lg py-3 px-4 transition-colors"
                  data-ocid="booking.whatsapp.button"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                    aria-label="WhatsApp"
                    role="img"
                  >
                    <title>WhatsApp</title>
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  {tr.sendOnWhatsApp}
                </a>

                <Button
                  data-ocid="booking.close.button"
                  className="w-full booking-btn text-white border-0 font-semibold"
                  onClick={handleClose}
                >
                  {tr.close}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
