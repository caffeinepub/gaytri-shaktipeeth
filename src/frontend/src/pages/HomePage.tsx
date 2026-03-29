import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Baby,
  Cake,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Heart,
  Home,
  MapPin,
  Menu,
  Phone,
  Scissors,
  Sparkles,
  Star,
  Sun,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import BookingModal, { type BookableService } from "../components/BookingModal";
import {
  useAartiTimings,
  useAllAnnouncements,
  useAllEvents,
  useAllGalleryItems,
} from "../hooks/useQueries";
import { type Lang, t } from "../translations";

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
}

const NAV_LINKS = [
  { key: "navHome", href: "#home" },
  { key: "navAbout", href: "#about" },
  { key: "navServices", href: "#services" },
  { key: "navAarti", href: "#aarti" },
  { key: "navEvents", href: "#events" },
  { key: "navGallery", href: "#gallery" },
  { key: "navContact", href: "#contact" },
  { key: "navDonation", href: "#donation" },
] as const;

const SERVICES: {
  nameKey: string;
  descKey: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  bookIcon: string;
  price: number | null;
  requiresAddress?: boolean;
}[] = [
  {
    nameKey: "service1Name",
    descKey: "service1Desc",
    icon: Star,
    bookIcon: "🙏",
    price: null,
  },
  {
    nameKey: "service2Name",
    descKey: "service2Desc",
    icon: Baby,
    bookIcon: "👶",
    price: null,
  },
  {
    nameKey: "service3Name",
    descKey: "service3Desc",
    icon: Cake,
    bookIcon: "🎂",
    price: null,
  },
  {
    nameKey: "service4Name",
    descKey: "service4Desc",
    icon: Heart,
    bookIcon: "🍚",
    price: null,
  },
  {
    nameKey: "service5Name",
    descKey: "service5Desc",
    icon: Flame,
    bookIcon: "🔥",
    price: null,
  },
  {
    nameKey: "service6Name",
    descKey: "service6Desc",
    icon: Sparkles,
    bookIcon: "✨",
    price: null,
  },
  {
    nameKey: "service7Name",
    descKey: "service7Desc",
    icon: Flame,
    bookIcon: "🕯️",
    price: null,
  },
  {
    nameKey: "service8Name",
    descKey: "service8Desc",
    icon: Sun,
    bookIcon: "🌅",
    price: null,
  },
  {
    nameKey: "service9Name",
    descKey: "service9Desc",
    icon: Heart,
    bookIcon: "💑",
    price: null,
  },
  {
    nameKey: "service10Name",
    descKey: "service10Desc",
    icon: Flame,
    bookIcon: "🪔",
    price: 1100,
  },
  {
    nameKey: "service11Name",
    descKey: "service11Desc",
    icon: Scissors,
    bookIcon: "✂️",
    price: 1150,
  },
  {
    nameKey: "service12Name",
    descKey: "service12Desc",
    icon: Star,
    bookIcon: "⭐",
    price: 1100,
  },
  {
    nameKey: "service13Name",
    descKey: "service13Desc",
    icon: Sparkles,
    bookIcon: "🔥",
    price: 500,
  },
  {
    nameKey: "service14Name",
    descKey: "service14Desc",
    icon: Flame,
    bookIcon: "🕉️",
    price: null,
  },
  {
    nameKey: "service15Name",
    descKey: "service15Desc",
    icon: Star,
    bookIcon: "🌸",
    price: 500,
  },
  {
    nameKey: "service16Name",
    descKey: "service16Desc",
    icon: Sparkles,
    bookIcon: "💡",
    price: null,
  },
  {
    nameKey: "shadiSanskarName",
    descKey: "shadiSanskarDesc",
    icon: Heart,
    bookIcon: "💍",
    price: 2500,
  },
  {
    nameKey: "mahamrityunjayName",
    descKey: "mahamrityunjayDesc",
    icon: Flame,
    bookIcon: "🔱",
    price: 300,
    requiresAddress: false,
  },
  {
    nameKey: "pujariViseshName",
    descKey: "pujariViseshDesc",
    icon: Home,
    bookIcon: "🏠",
    price: 1100,
    requiresAddress: true,
  },
];

function SectionDivider({ symbol = "\u0965" }: { symbol?: string }) {
  return (
    <div className="temple-divider">
      <span className="temple-ornament text-2xl">{symbol}</span>
    </div>
  );
}

function formatDate(ts: bigint, lang: Lang): string {
  try {
    const ms = Number(ts) / 1_000_000;
    return new Date(ms).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

const UPI_ID = "20260231033452-iservuqrsbrp@cbin";
const QR_IMG =
  "/assets/uploads/img20260327164955-019d2fbc-e3b6-7449-a3c0-b810b9eed941-1.jpg";
const TRUSTEE_PHOTO =
  "/assets/uploads/img-20260329-wa0007-019d381e-7575-70bb-8bca-a83d7d80483e-1.jpg";

function DonationSection({ lang }: { lang: Lang }) {
  const tr = t[lang];
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    mobile?: string;
    amount?: string;
  }>({});
  const [copied, setCopied] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = tr.nameRequired;
    if (!/^\d{10}$/.test(mobile)) e.mobile = tr.mobileRequired;
    if (!amount.trim()) e.amount = tr.donationAmountRequired;
    else if (Number(amount) <= 0 || Number.isNaN(Number(amount)))
      e.amount = tr.donationAmountInvalid;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleProceed = () => {
    if (validate()) setStep(2);
  };

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(UPI_ID).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDonated = () => setStep(3);

  const handleReset = () => {
    setStep(1);
    setName("");
    setMobile("");
    setAmount("");
    setErrors({});
  };

  const whatsappMsg = encodeURIComponent(
    `नमस्ते! मैंने मासिक सहयोग दान किया है।\n\n👤 नाम: ${name}\n📞 मोबाइल: ${mobile}\n💰 दान राशि: ₹${amount}\n\nकृपया दान की पुष्टि करें। 🙏`,
  );
  const whatsappUrl = `https://wa.me/917759067416?text=${whatsappMsg}`;

  return (
    <section id="donation" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <SectionDivider symbol="🙏" />
          <h2 className="font-serif text-4xl text-primary text-center mb-2">
            {tr.donationTitle}
          </h2>
          <p className="text-center text-muted-foreground mb-1">
            {tr.donationSubtitle}
          </p>
          <SectionDivider />

          <div className="max-w-lg mx-auto mt-10">
            <Card className="card-temple shadow-temple">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full saffron-gradient flex items-center justify-center flex-shrink-0">
                    <Heart size={24} className="text-white" />
                  </div>
                  <div>
                    <CardTitle className="font-serif text-primary text-lg">
                      {tr.donationTitle}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {tr.donationDesc}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <AnimatePresence mode="wait">
                  {/* Step 1: Details */}
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="donation-name"
                          className="text-sm font-medium text-foreground mb-1 block"
                        >
                          {tr.yourName}
                        </label>
                        <Input
                          id="donation-name"
                          data-ocid="donation.name.input"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={tr.yourName}
                        />
                        {errors.name && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="donation-mobile"
                          className="text-sm font-medium text-foreground mb-1 block"
                        >
                          {tr.mobileNumber}
                        </label>
                        <Input
                          id="donation-mobile"
                          data-ocid="donation.mobile.input"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="10 digit number"
                          maxLength={10}
                          inputMode="numeric"
                        />
                        {errors.mobile && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.mobile}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="donation-amount"
                          className="text-sm font-medium text-foreground mb-1 block"
                        >
                          {tr.donationAmount}
                        </label>
                        <Input
                          id="donation-amount"
                          data-ocid="donation.amount.input"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder={tr.donationAmountPlaceholder}
                          inputMode="numeric"
                        />
                        {errors.amount && (
                          <p className="text-xs text-destructive mt-1">
                            {errors.amount}
                          </p>
                        )}
                      </div>
                      <Button
                        data-ocid="donation.proceed.button"
                        className="w-full saffron-gradient text-white border-0 font-bold"
                        onClick={handleProceed}
                      >
                        {tr.proceedToDonation}
                      </Button>
                    </motion.div>
                  )}

                  {/* Step 2: Payment */}
                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      <div className="text-center">
                        <p className="text-sm font-medium text-muted-foreground mb-1">
                          {tr.donationAmount}
                        </p>
                        <p className="text-4xl font-bold text-primary">
                          ₹{amount}
                        </p>
                      </div>

                      <div className="rounded-lg bg-accent/30 p-3 text-center">
                        <p className="text-sm font-semibold text-foreground mb-3">
                          {tr.donationInstructions}
                        </p>
                        <img
                          src={QR_IMG}
                          alt="UPI QR Code"
                          className="w-48 h-48 object-contain mx-auto rounded-lg border border-border"
                        />
                      </div>

                      <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
                        <span className="text-xs font-mono text-foreground flex-1 break-all">
                          {UPI_ID}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyUPI}
                          className="shrink-0 p-1 hover:bg-accent rounded"
                          title="Copy UPI ID"
                        >
                          {copied ? (
                            <CheckCircle2
                              size={16}
                              className="text-green-600"
                            />
                          ) : (
                            <Copy size={16} className="text-muted-foreground" />
                          )}
                        </button>
                      </div>

                      <Button
                        data-ocid="donation.confirm.button"
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                        onClick={handleDonated}
                      >
                        {tr.iDonated}
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full"
                        onClick={() => setStep(1)}
                      >
                        {tr.back}
                      </Button>
                    </motion.div>
                  )}

                  {/* Step 3: Confirmation */}
                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4 text-center"
                    >
                      <div className="flex justify-center">
                        <CheckCircle2 size={56} className="text-green-600" />
                      </div>
                      <h3 className="font-serif text-2xl text-primary font-bold">
                        {tr.donationConfirmed}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {tr.donationThankYou}
                      </p>

                      <div className="rounded-lg bg-accent/40 p-4 text-left space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {tr.bookingName}
                          </span>
                          <span className="font-semibold">{name}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {tr.mobileNumber}
                          </span>
                          <span className="font-semibold">{mobile}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {tr.donationAmount}
                          </span>
                          <span className="font-bold text-primary">
                            ₹{amount}
                          </span>
                        </div>
                      </div>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ocid="donation.whatsapp.button"
                      >
                        <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold">
                          📲 {tr.sendDonationOnWhatsApp}
                        </Button>
                      </a>

                      <Button
                        data-ocid="donation.reset.button"
                        variant="outline"
                        className="w-full"
                        onClick={handleReset}
                      >
                        {tr.donateAgain}
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const WebsiteQRCode = ({ lang }: { lang: Lang }) => {
  const tr = t[lang];
  const url = window.location.origin;
  const handleDownload = () => {
    const canvas = document.querySelector(
      "#website-qr-canvas canvas",
    ) as HTMLCanvasElement;
    if (!canvas) {
      const svgEl = document.querySelector(
        "#website-qr-canvas svg",
      ) as SVGElement;
      if (!svgEl) return;
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url2 = URL.createObjectURL(svgBlob);
      const a = document.createElement("a");
      a.href = url2;
      a.download = "gayatri-mandir-qr.svg";
      a.click();
      URL.revokeObjectURL(url2);
      return;
    }
    const link = document.createElement("a");
    link.download = "gayatri-mandir-qr.png";
    link.href = canvas.toDataURL();
    link.click();
  };
  return (
    <div className="flex flex-col items-center gap-6">
      <div
        id="website-qr-canvas"
        className="p-4 bg-white border-4 border-primary rounded-2xl shadow-temple"
      >
        <QRCodeSVG
          value={url}
          size={220}
          fgColor="#b45309"
          bgColor="#ffffff"
          level="H"
          includeMargin
        />
      </div>
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-1 font-mono break-all">
          {url}
        </p>
      </div>
      <Button
        onClick={handleDownload}
        className="saffron-gradient text-white font-semibold px-6 py-2 rounded-full"
      >
        📥 {tr.qrDownload}
      </Button>
    </div>
  );
};

export default function HomePage({ lang, setLang }: Props) {
  const tr = t[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [bookingService, setBookingService] = useState<BookableService | null>(
    null,
  );
  const [bookingOpen, setBookingOpen] = useState(false);

  const { data: aartiTimings, isLoading: aartiLoading } = useAartiTimings();
  const { data: events, isLoading: eventsLoading } = useAllEvents();
  const { data: galleryItems, isLoading: galleryLoading } =
    useAllGalleryItems();
  const { data: announcements } = useAllAnnouncements();

  const morning = aartiTimings?.morningTime ?? "5:00 AM";
  const evening = aartiTimings?.eveningTime ?? "5:00 PM";

  const scrollTo = (id: string) => {
    document
      .getElementById(id.replace("#", ""))
      ?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const openLightbox = (url: string) => setLightboxImg(url);
  const closeLightbox = () => setLightboxImg(null);

  const openBooking = (service: BookableService) => {
    setBookingService(service);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="fixed top-0 z-50 w-full saffron-gradient text-primary-foreground shadow-lg">
        <nav className="container mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🪔</span>
            <div>
              <div className="font-serif font-bold text-lg leading-tight">
                {tr.templeNameMain}
              </div>
              <div className="text-xs opacity-80">
                {tr.location.split(",")[0]}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                type="button"
                key={link.key}
                data-ocid={`nav.${link.key.replace("nav", "").toLowerCase()}.link`}
                onClick={() => scrollTo(link.href)}
                className="px-3 py-1.5 text-sm font-medium rounded hover:bg-white/20 transition-colors"
              >
                {tr[link.key as keyof typeof tr]}
              </button>
            ))}
            <a
              href="/admin"
              data-ocid="nav.admin.link"
              className="px-3 py-1.5 text-sm font-medium rounded hover:bg-white/20 transition-colors"
            >
              {tr.navAdmin}
            </a>
            <button
              type="button"
              data-ocid="nav.lang.toggle"
              onClick={() => setLang(lang === "hi" ? "en" : "hi")}
              className="ml-2 px-3 py-1 text-sm font-bold rounded-full bg-white/20 hover:bg-white/30 border border-white/40 transition-colors"
            >
              {lang === "hi" ? "EN" : "HI"}
            </button>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              data-ocid="nav.lang.toggle"
              onClick={() => setLang(lang === "hi" ? "en" : "hi")}
              className="px-2 py-1 text-sm font-bold rounded-full bg-white/20 border border-white/40"
            >
              {lang === "hi" ? "EN" : "HI"}
            </button>
            <button
              type="button"
              data-ocid="nav.menu.toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded hover:bg-white/20"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden bg-primary/95"
            >
              <div className="flex flex-col px-4 pb-4 gap-1">
                {NAV_LINKS.map((link) => (
                  <button
                    type="button"
                    key={link.key}
                    onClick={() => scrollTo(link.href)}
                    className="text-left py-2 px-3 rounded hover:bg-white/20 text-sm font-medium"
                  >
                    {tr[link.key as keyof typeof tr]}
                  </button>
                ))}
                <a
                  href="/admin"
                  className="py-2 px-3 rounded hover:bg-white/20 text-sm font-medium"
                >
                  {tr.navAdmin}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center"
        style={{
          backgroundImage:
            "url('/assets/uploads/img20260327170933-019d3828-6c25-7226-8448-17d3bab87103-1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        <div className="hero-overlay absolute inset-0" />
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10 text-center text-white px-4"
        >
          <div className="text-5xl mb-4">🪔</div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-3 text-white drop-shadow-lg">
            {tr.templeNameMain}
          </h1>
          <div className="text-xl md:text-2xl opacity-90 mb-4 font-serif">
            {tr.templeNameSub}
          </div>
          <div className="flex items-center justify-center gap-2 mb-6 text-sm md:text-base opacity-80">
            <MapPin size={16} />
            <span>{tr.location}</span>
          </div>
          <div className="text-3xl md:text-4xl font-serif font-bold text-yellow-300 drop-shadow-lg mb-2">
            ॉं {tr.tagline} ॉं
          </div>
          <div className="text-base opacity-75 italic">{tr.taglineSub}</div>
          <button
            type="button"
            onClick={() => scrollTo("#about")}
            className="mt-8 px-8 py-3 rounded-full bg-secondary text-secondary-foreground font-bold text-lg shadow-lg hover:bg-secondary/80 transition-colors"
          >
            {tr.navAbout} ↓
          </button>
        </motion.div>
      </section>

      {/* Announcements Banner */}
      {announcements && announcements.length > 0 && (
        <div className="bg-secondary/20 border-y border-secondary/40 py-3">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 overflow-x-auto">
              <span className="text-primary font-bold text-sm whitespace-nowrap">
                📢
              </span>
              {announcements.slice(0, 3).map((a) => (
                <span
                  key={a.text}
                  className="text-sm text-foreground whitespace-nowrap"
                >
                  {a.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* About */}
      <section id="about" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="ॉं" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.aboutTitle}
            </h2>
            <SectionDivider />
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 items-center mt-8">
              <div>
                <p className="text-base leading-relaxed text-foreground mb-6">
                  {tr.aboutText}
                </p>
                <Card className="card-temple bg-accent/40">
                  <CardContent className="pt-5 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full flex-shrink-0 overflow-hidden border-2 border-primary/30">
                      <img
                        src={TRUSTEE_PHOTO}
                        alt="Shree Shambhu Panday"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                        {tr.trusteeTitle}
                      </div>
                      <div className="font-serif text-xl font-bold text-primary">
                        {tr.trusteeName}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="relative">
                <img
                  src={TRUSTEE_PHOTO}
                  alt={tr.deityPhoto}
                  className="rounded-xl w-full object-cover shadow-temple border-2 border-primary/20"
                  style={{ maxHeight: 380 }}
                />
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-secondary/30 -z-10" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20 bg-accent/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="🙏" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.servicesTitle}
            </h2>
            <SectionDivider />
            <div className="max-w-6xl mx-auto mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {SERVICES.map((service, i) => {
                const Icon = service.icon;
                return (
                  <motion.div
                    key={service.nameKey}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    data-ocid={`services.item.${i + 1}`}
                  >
                    <Card className="card-temple h-full flex flex-col hover:shadow-temple transition-all hover:-translate-y-1 bg-card">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                            <Icon size={26} className="text-red-900" />
                          </div>
                          {service.price != null ? (
                            <Badge className="saffron-gradient text-white border-0 font-bold">
                              ₹{service.price}
                            </Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-700 border-green-200 font-semibold">
                              निःशुल्क
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="font-serif text-primary text-base leading-snug mt-2">
                          {tr[service.nameKey as keyof typeof tr]}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-col flex-1 gap-3">
                        <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                          {tr[service.descKey as keyof typeof tr]}
                        </p>
                        <Button
                          size="sm"
                          data-ocid={`services.book.button.${i + 1}`}
                          className="w-full saffron-gradient text-white border-0 font-semibold hover:opacity-90"
                          onClick={() =>
                            openBooking({
                              nameKey: service.nameKey,
                              price: service.price,
                              icon: service.bookIcon,
                              requiresAddress: service.requiresAddress ?? false,
                            })
                          }
                        >
                          {tr.bookNow} 🙏
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Aarti Timings */}
      <section id="aarti" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="🔔" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.aartiTitle}
            </h2>
            <SectionDivider />
            <div className="max-w-2xl mx-auto mt-10">
              {aartiLoading ? (
                <div
                  className="grid md:grid-cols-2 gap-6"
                  data-ocid="aarti.loading_state"
                >
                  <Skeleton className="h-36 rounded-xl" />
                  <Skeleton className="h-36 rounded-xl" />
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="card-temple text-center bg-card hover:shadow-temple transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="text-4xl mb-2">🌅</div>
                      <CardTitle className="font-serif text-primary text-xl">
                        {tr.morningAarti}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-center gap-2">
                        <Clock size={20} className="text-secondary" />
                        <span className="text-3xl font-bold text-secondary">
                          {morning}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="card-temple text-center bg-card hover:shadow-temple transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="text-4xl mb-2">🌇</div>
                      <CardTitle className="font-serif text-primary text-xl">
                        {tr.eveningAarti}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-center gap-2">
                        <Clock size={20} className="text-secondary" />
                        <span className="text-3xl font-bold text-secondary">
                          {evening}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Events */}
      <section id="events" className="py-20 bg-accent/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="🎊" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.eventsTitle}
            </h2>
            <SectionDivider />
            <div className="max-w-5xl mx-auto mt-10">
              {eventsLoading ? (
                <div
                  className="grid md:grid-cols-3 gap-6"
                  data-ocid="events.loading_state"
                >
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-52 rounded-xl" />
                  ))}
                </div>
              ) : !events || events.length === 0 ? (
                <div
                  className="text-center py-16"
                  data-ocid="events.empty_state"
                >
                  <div className="text-5xl mb-4">📅</div>
                  <p className="text-muted-foreground text-lg">{tr.noEvents}</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.map((event, i) => (
                    <motion.div
                      key={event.title}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      data-ocid={`events.item.${i + 1}`}
                    >
                      <Card className="card-temple h-full flex flex-col hover:shadow-temple transition-shadow">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="font-serif text-primary text-lg leading-snug">
                              {event.title}
                            </CardTitle>
                            <Badge className="saffron-gradient text-white border-0 shrink-0 text-xs">
                              {formatDate(event.date, lang)}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col gap-3">
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {event.description}
                          </p>
                          {event.location && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-auto">
                              <MapPin size={12} className="text-secondary" />
                              <span>{event.location}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="📸" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.galleryTitle}
            </h2>
            <SectionDivider />
            <div className="max-w-5xl mx-auto mt-10">
              {galleryLoading ? (
                <div
                  className="grid grid-cols-2 md:grid-cols-3 gap-4"
                  data-ocid="gallery.loading_state"
                >
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton key={i} className="aspect-square rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <GalleryCard
                    imgUrl="/assets/uploads/img20260327170933-019d3828-6c25-7226-8448-17d3bab87103-1.jpg"
                    title={tr.deityPhoto}
                    caption={tr.deityCaption}
                    index={1}
                    onClick={openLightbox}
                  />
                  {galleryItems?.map((item, i) => (
                    <BackendGalleryCard
                      key={item.title}
                      item={item}
                      index={i + 2}
                      lang={lang}
                      onClick={openLightbox}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={closeLightbox}
            data-ocid="gallery.modal"
          >
            <button
              type="button"
              className="absolute top-4 right-4 text-white"
              data-ocid="gallery.close_button"
              onClick={closeLightbox}
            >
              <X size={32} />
            </button>
            <div
              className="max-h-[85vh] max-w-full"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxImg}
                alt="Gallery"
                className="max-h-[85vh] max-w-full rounded-lg"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact */}
      <section id="contact" className="py-20 bg-accent/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="📍" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.contactTitle}
            </h2>
            <SectionDivider />
            <div className="max-w-2xl mx-auto mt-10">
              <Card className="card-temple">
                <CardContent className="pt-6 space-y-6">
                  {/* Address */}
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full saffron-gradient flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MapPin size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {tr.address}
                      </div>
                      <div className="font-medium text-foreground">
                        {tr.addressValue}
                      </div>
                    </div>
                  </div>

                  {/* Phone */}
                  <div
                    className="flex gap-4 items-start"
                    data-ocid="contact.phone.card"
                  >
                    <div className="w-10 h-10 rounded-full saffron-gradient flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Phone size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {tr.phone}
                      </div>
                      <a
                        href="tel:9955035409"
                        data-ocid="contact.phone.link"
                        className="font-bold text-primary text-lg hover:underline"
                      >
                        {tr.phoneValue}
                      </a>
                      <div className="text-xs text-muted-foreground mt-1">
                        {tr.bookingNote}
                      </div>
                    </div>
                  </div>

                  {/* Trustee */}
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full saffron-gradient flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {tr.trusteeTitle}
                      </div>
                      <div className="font-serif font-bold text-primary text-lg">
                        {tr.trusteeName}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg overflow-hidden border border-border">
                    <iframe
                      title="Temple Location"
                      src="https://maps.google.com/maps?q=Hasanpur,+Uttar+Pradesh&t=&z=13&ie=UTF8&iwloc=&output=embed"
                      className="w-full h-48"
                      loading="lazy"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Donation Section */}
      <DonationSection lang={lang} />

      {/* QR Code Section */}
      <section id="qr-code" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <SectionDivider symbol="📱" />
            <h2 className="font-serif text-4xl text-primary text-center mb-3">
              {tr.qrTitle}
            </h2>
            <p className="text-center text-muted-foreground mb-8">
              {tr.qrDesc}
            </p>
            <SectionDivider />
            <WebsiteQRCode lang={lang} />
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="saffron-gradient text-white">
        <div className="container mx-auto px-4 py-10 text-center">
          <div className="text-3xl mb-2">🪔</div>
          <div className="font-serif text-2xl font-bold mb-1">
            {tr.templeNameMain}
          </div>
          <div className="text-sm opacity-80 mb-4">{tr.location}</div>
          <div className="text-xl font-serif text-yellow-300 mb-6">
            ॉं {tr.footerTagline} ॉं
          </div>
          <div className="border-t border-white/20 pt-4 text-xs opacity-70">
            &copy; {new Date().getFullYear()} {tr.templeNameMain}.{" "}
            {tr.builtWith}{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-100"
            >
              caffeine.ai
            </a>
          </div>
          <div className="text-sm font-semibold mt-2 opacity-90">
            Gaytri Shaktipeeth Gayatri Mandir PauniHasanpur
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        service={bookingService}
        lang={lang}
      />
    </div>
  );
}

function GalleryCard({
  imgUrl,
  title,
  caption,
  index,
  onClick,
}: {
  imgUrl: string;
  title: string;
  caption: string;
  index: number;
  onClick: (url: string) => void;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="relative group cursor-pointer rounded-xl overflow-hidden shadow-md border border-border w-full text-left"
      data-ocid={`gallery.item.${index}`}
      onClick={() => onClick(imgUrl)}
    >
      <img
        src={imgUrl}
        alt={title}
        className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-colors flex items-end">
        <div className="p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="text-sm font-semibold">{title}</div>
          <div className="text-xs opacity-80">{caption}</div>
        </div>
      </div>
    </motion.button>
  );
}

function BackendGalleryCard({
  item,
  index,
  lang,
  onClick,
}: {
  item: import("../backend.d").GalleryItemFields;
  index: number;
  lang: Lang;
  onClick: (url: string) => void;
}) {
  const url = item.blob.getDirectURL();
  const caption = lang === "hi" ? item.captionHindi : item.captionEnglish;
  return (
    <GalleryCard
      imgUrl={url}
      title={item.title}
      caption={caption}
      index={index}
      onClick={onClick}
    />
  );
}
