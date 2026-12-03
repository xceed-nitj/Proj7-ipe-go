import { useEffect, useState } from "react";
import axios from "axios";
import { CalendarClock, Download, ExternalLink, FileText, FileSpreadsheet } from "lucide-react";
import getEnvironment from "../getenvironment";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// The presentation schedule is managed from the admin panel's Announcements
// tab: any visible announcement whose title contains "schedule" is listed here.
// Its rich-text description (tables work) is shown inline and its Link — an
// uploaded PDF/Excel or any URL — becomes the View/Download buttons.
const isSchedule = (a) => !a.hidden && /schedule/i.test(a.title || "");

const fileKind = (url = "") => {
  const ext = (url.split("?")[0].match(/\.([a-z0-9]+)$/i)?.[1] || "").toLowerCase();
  if (ext === "pdf") return { label: "PDF", Icon: FileText };
  if (["xls", "xlsx", "csv"].includes(ext)) return { label: ext.toUpperCase(), Icon: FileSpreadsheet };
  if (ext) return { label: ext.toUpperCase(), Icon: FileText };
  return null;
};

function ScheduleCard({ item }) {
  const kind = fileKind(item.link);
  return (
    <article className="bg-white rounded-2xl border border-[#D8E3DD] shadow-sm overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-[#2D6A4F] via-[#40916C] to-[#74C69D]" />
      <div className="p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1B4332] flex items-center gap-2">
              <CalendarClock className="w-6 h-6 text-[#2D6A4F] shrink-0" />
              <span>{item.title}</span>
              {item.new && (
                <span className="ml-1 text-[11px] font-semibold uppercase tracking-wide bg-[#FFE8A3] text-[#7A5B00] px-2 py-0.5 rounded-full">
                  New
                </span>
              )}
            </h2>
            {item.metaDescription && (
              <p className="mt-2 text-[#40584C]">{item.metaDescription}</p>
            )}
          </div>

          {item.link && (
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#2D6A4F] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#40916C] transition"
              >
                {kind ? <Download className="w-4 h-4" /> : <ExternalLink className="w-4 h-4" />}
                {kind ? `Download ${kind.label}` : "Open schedule"}
              </a>
            </div>
          )}
        </div>

        {item.description && item.description !== "<p><br></p>" && (
          <div className="mt-5 overflow-x-auto">
            <div
              className="schedule-content prose max-w-none text-gray-800 prose-headings:text-[#1B4332] prose-a:text-[#2D6A4F]"
              dangerouslySetInnerHTML={{ __html: item.description }}
            />
          </div>
        )}
      </div>
    </article>
  );
}

export default function Schedule({ confid }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const apiUrl = await getEnvironment();
        const res = await axios.get(
          `${apiUrl}/conferencemodule/announcements/conf/${confid}`,
          { withCredentials: true }
        );
        if (cancelled) return;
        setItems(
          (res.data || [])
            .filter(isSchedule)
            .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
        );
      } catch (err) {
        console.error("Schedule fetch failed:", err);
        if (!cancelled) setItems([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [confid]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F7F5]">
      <Navbar />

      <header className="bg-gradient-to-br from-[#1B4332] via-[#2D6A4F] to-[#40916C] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <p className="uppercase tracking-[0.2em] text-xs sm:text-sm text-[#B7E4C7] font-semibold">
            GLOGIFT 2026
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-extrabold">
            Presentation Schedule
          </h1>
          <p className="mt-3 max-w-2xl text-[#D8F3DC]">
            Session-wise schedule of paper presentations. Please check back
            regularly — the schedule may be updated.
          </p>
        </div>
      </header>

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {items === null &&
          [0, 1].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#D8E3DD] p-7 animate-pulse space-y-3">
              <div className="h-6 bg-[#D8E3DD] rounded w-1/2" />
              <div className="h-4 bg-[#E6EEEA] rounded w-3/4" />
              <div className="h-32 bg-[#EEF3F0] rounded" />
            </div>
          ))}

        {items?.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#D8E3DD] p-10 text-center">
            <CalendarClock className="w-10 h-10 mx-auto text-[#74C69D]" />
            <h2 className="mt-3 text-xl font-bold text-[#1B4332]">Schedule coming soon</h2>
            <p className="mt-1 text-[#40584C]">
              The presentation schedule will be published here once it is finalised.
            </p>
          </div>
        )}

        {items?.map((item) => <ScheduleCard key={item._id} item={item} />)}
      </main>

      <Footer />
    </div>
  );
}
