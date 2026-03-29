import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAartiTimings,
  useAddGalleryItem,
  useAllAnnouncements,
  useAllEvents,
  useAllGalleryItems,
  useCreateAnnouncement,
  useCreateEvent,
  useIsAdmin,
  useUpdateAartiTimings,
} from "../hooks/useQueries";
import { type Lang, t } from "../translations";

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
}

function formatDateBigInt(dateStr: string): bigint {
  try {
    return BigInt(new Date(dateStr).getTime() * 1_000_000);
  } catch {
    return BigInt(Date.now() * 1_000_000);
  }
}

export default function AdminPage({ lang, setLang }: Props) {
  const tr = t[lang];
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();

  if (isInitializing) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="text-5xl mb-4">🪔</div>
          <h1 className="font-serif text-3xl text-primary mb-2">
            {tr.adminPanel}
          </h1>
          <p className="text-muted-foreground mb-6">{tr.templeNameMain}</p>
          <Button
            data-ocid="admin.login.button"
            onClick={() => login()}
            disabled={loginStatus === "logging-in"}
            className="saffron-gradient text-white border-0 px-8 py-3 text-base"
          >
            {loginStatus === "logging-in" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {tr.checking}
              </>
            ) : (
              tr.login
            )}
          </Button>
          <div className="mt-4">
            <a href="/" className="text-sm text-muted-foreground underline">
              ← {tr.navHome}
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center" data-ocid="admin.error_state">
          <div className="text-5xl mb-4">🚫</div>
          <h2 className="font-serif text-2xl text-primary mb-2">
            {tr.accessDenied}
          </h2>
          <p className="text-muted-foreground mb-6">{tr.accessDeniedMsg}</p>
          <Button
            variant="outline"
            onClick={() => clear()}
            data-ocid="admin.logout.button"
          >
            {tr.logout}
          </Button>
          <div className="mt-3">
            <a href="/" className="text-sm text-muted-foreground underline">
              ← {tr.navHome}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="saffron-gradient text-white py-4 px-6">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🪔</span>
            <div>
              <div className="font-serif font-bold text-lg">
                {tr.templeNameMain}
              </div>
              <div className="text-xs opacity-80">{tr.adminPanel}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-ocid="admin.lang.toggle"
              onClick={() => setLang(lang === "hi" ? "en" : "hi")}
              className="px-2 py-1 text-xs font-bold rounded-full bg-white/20 border border-white/40"
            >
              {lang === "hi" ? "EN" : "HI"}
            </button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => clear()}
              className="border-white/40 text-white hover:bg-white/20 bg-transparent"
              data-ocid="admin.logout.button"
            >
              {tr.logout}
            </Button>
            <a href="/" className="text-xs underline opacity-80">
              ← {tr.navHome}
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="events">
          <TabsList className="mb-6 bg-accent/40" data-ocid="admin.tab">
            <TabsTrigger value="events" data-ocid="admin.events.tab">
              {tr.eventsTab}
            </TabsTrigger>
            <TabsTrigger value="gallery" data-ocid="admin.gallery.tab">
              {tr.galleryTab}
            </TabsTrigger>
            <TabsTrigger
              value="announcements"
              data-ocid="admin.announcements.tab"
            >
              {tr.announcementsTab}
            </TabsTrigger>
            <TabsTrigger value="aarti" data-ocid="admin.aarti.tab">
              {tr.aartiTab}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="events">
            <EventsPanel lang={lang} />
          </TabsContent>
          <TabsContent value="gallery">
            <GalleryPanel lang={lang} />
          </TabsContent>
          <TabsContent value="announcements">
            <AnnouncementsPanel lang={lang} />
          </TabsContent>
          <TabsContent value="aarti">
            <AartiPanel lang={lang} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function EventsPanel({ lang }: { lang: Lang }) {
  const tr = t[lang];
  const { data: events, isLoading } = useAllEvents();
  const createEvent = useCreateEvent();
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createEvent.mutateAsync({
        title: form.title,
        description: form.description,
        date: formatDateBigInt(form.date),
        location: form.location,
        created: BigInt(Date.now() * 1_000_000),
      });
      setForm({ title: "", description: "", date: "", location: "" });
      toast.success(`${tr.save} ✓`);
    } catch {
      toast.error("Error saving event");
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card className="card-temple">
        <CardHeader>
          <CardTitle className="font-serif text-primary">
            {tr.addEvent}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{tr.title}</Label>
              <Input
                data-ocid="events.title.input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label>{tr.description}</Label>
              <Textarea
                data-ocid="events.description.textarea"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={3}
                required
              />
            </div>
            <div>
              <Label>{tr.date}</Label>
              <Input
                data-ocid="events.date.input"
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label>{tr.locationLabel}</Label>
              <Input
                data-ocid="events.location.input"
                value={form.location}
                onChange={(e) =>
                  setForm((p) => ({ ...p, location: e.target.value }))
                }
              />
            </div>
            <Button
              type="submit"
              data-ocid="events.submit_button"
              disabled={createEvent.isPending}
              className="w-full saffron-gradient text-white border-0"
            >
              {createEvent.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {tr.save}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-serif text-xl text-primary mb-4">{tr.eventsTab}</h3>
        {isLoading ? (
          <div data-ocid="events.loading_state">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : !events || events.length === 0 ? (
          <div
            className="text-muted-foreground text-center py-8"
            data-ocid="events.empty_state"
          >
            {tr.noEvents}
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((ev, i) => (
              <Card
                key={ev.title}
                className="card-temple"
                data-ocid={`events.item.${i + 1}`}
              >
                <CardContent className="pt-4">
                  <div className="font-semibold text-primary">{ev.title}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {ev.description}
                  </div>
                  {ev.location && (
                    <div className="text-xs text-muted-foreground mt-1">
                      📍 {ev.location}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GalleryPanel({ lang }: { lang: Lang }) {
  const tr = t[lang];
  const { data: items, isLoading } = useAllGalleryItems();
  const addItem = useAddGalleryItem();
  const [form, setForm] = useState({
    title: "",
    captionHindi: "",
    captionEnglish: "",
    file: null as File | null,
    uploading: false,
    progress: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.file) return;
    setForm((p) => ({ ...p, uploading: true }));
    try {
      const buffer = await form.file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setForm((p) => ({ ...p, progress: pct }));
      });
      await addItem.mutateAsync({
        title: form.title,
        captionHindi: form.captionHindi,
        captionEnglish: form.captionEnglish,
        blob,
      });
      setForm({
        title: "",
        captionHindi: "",
        captionEnglish: "",
        file: null,
        uploading: false,
        progress: 0,
      });
      toast.success(`${tr.save} ✓`);
    } catch {
      toast.error("Error uploading image");
      setForm((p) => ({ ...p, uploading: false }));
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card className="card-temple">
        <CardHeader>
          <CardTitle className="font-serif text-primary">
            {tr.addGalleryItem}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{tr.title}</Label>
              <Input
                data-ocid="gallery.title.input"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                required
              />
            </div>
            <div>
              <Label>{tr.captionHindi}</Label>
              <Input
                data-ocid="gallery.caption_hindi.input"
                value={form.captionHindi}
                onChange={(e) =>
                  setForm((p) => ({ ...p, captionHindi: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>{tr.captionEnglish}</Label>
              <Input
                data-ocid="gallery.caption_english.input"
                value={form.captionEnglish}
                onChange={(e) =>
                  setForm((p) => ({ ...p, captionEnglish: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>{tr.selectImage}</Label>
              <Input
                data-ocid="gallery.upload_button"
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setForm((p) => ({ ...p, file: e.target.files?.[0] ?? null }))
                }
                required
              />
            </div>
            {form.uploading && (
              <div className="text-sm text-muted-foreground">
                Uploading... {form.progress}%
              </div>
            )}
            <Button
              type="submit"
              data-ocid="gallery.submit_button"
              disabled={form.uploading || addItem.isPending}
              className="w-full saffron-gradient text-white border-0"
            >
              {form.uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {tr.save}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-serif text-xl text-primary mb-4">
          {tr.galleryTab}
        </h3>
        {isLoading ? (
          <div data-ocid="gallery.loading_state">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : !items || items.length === 0 ? (
          <div
            className="text-muted-foreground text-center py-8"
            data-ocid="gallery.empty_state"
          >
            No gallery items yet
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {items.map((item, i) => (
              <div
                key={item.title}
                className="rounded-lg overflow-hidden border border-border"
                data-ocid={`gallery.item.${i + 1}`}
              >
                <img
                  src={item.blob.getDirectURL()}
                  alt={item.title}
                  className="w-full aspect-square object-cover"
                />
                <div className="p-2">
                  <div className="text-sm font-medium truncate">
                    {item.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AnnouncementsPanel({ lang }: { lang: Lang }) {
  const tr = t[lang];
  const { data: items, isLoading } = useAllAnnouncements();
  const create = useCreateAnnouncement();
  const [text, setText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create.mutateAsync({ text, date: BigInt(Date.now() * 1_000_000) });
      setText("");
      toast.success(`${tr.save} ✓`);
    } catch {
      toast.error("Error saving announcement");
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <Card className="card-temple">
        <CardHeader>
          <CardTitle className="font-serif text-primary">
            {tr.addAnnouncement}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{tr.announcementText}</Label>
              <Textarea
                data-ocid="announcements.text.textarea"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                required
              />
            </div>
            <Button
              type="submit"
              data-ocid="announcements.submit_button"
              disabled={create.isPending}
              className="w-full saffron-gradient text-white border-0"
            >
              {create.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {tr.save}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h3 className="font-serif text-xl text-primary mb-4">
          {tr.announcements}
        </h3>
        {isLoading ? (
          <div data-ocid="announcements.loading_state">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : !items || items.length === 0 ? (
          <div
            className="text-muted-foreground text-center py-8"
            data-ocid="announcements.empty_state"
          >
            No announcements yet
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, i) => (
              <Card
                key={item.text}
                className="card-temple"
                data-ocid={`announcements.item.${i + 1}`}
              >
                <CardContent className="pt-4">
                  <p className="text-sm">{item.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AartiPanel({ lang }: { lang: Lang }) {
  const tr = t[lang];
  const { data: timings, isLoading } = useAartiTimings();
  const update = useUpdateAartiTimings();
  const [morning, setMorning] = useState("");
  const [evening, setEvening] = useState("");

  useEffect(() => {
    if (timings) {
      setMorning(timings.morningTime);
      setEvening(timings.eveningTime);
    }
  }, [timings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await update.mutateAsync({
        morningTime: morning || "6:00 AM",
        eveningTime: evening || "7:00 PM",
      });
      toast.success(`${tr.update} ✓`);
    } catch {
      toast.error("Error updating timings");
    }
  };

  return (
    <div className="max-w-md">
      <Card className="card-temple">
        <CardHeader>
          <CardTitle className="font-serif text-primary">
            {tr.aartiTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div data-ocid="aarti.loading_state">
              <Loader2 className="animate-spin text-primary" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>{tr.morningTime}</Label>
                <Input
                  data-ocid="aarti.morning.input"
                  value={morning}
                  onChange={(e) => setMorning(e.target.value)}
                  placeholder="6:00 AM"
                />
              </div>
              <div>
                <Label>{tr.eveningTime}</Label>
                <Input
                  data-ocid="aarti.evening.input"
                  value={evening}
                  onChange={(e) => setEvening(e.target.value)}
                  placeholder="7:00 PM"
                />
              </div>
              <Button
                type="submit"
                data-ocid="aarti.submit_button"
                disabled={update.isPending}
                className="w-full saffron-gradient text-white border-0"
              >
                {update.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {tr.update}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
