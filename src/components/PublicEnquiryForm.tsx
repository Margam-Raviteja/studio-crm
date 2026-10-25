import React, { useState } from 'react';
import { ArrowLeft, Calendar, Camera, CheckCircle2, Heart, MapPin, Send, Sparkles } from 'lucide-react';
import { useStudio, formatINR } from '../context/StudioContext';

interface PublicEnquiryFormProps {
  onBackToLanding: () => void;
  onOpenAppLeads: () => void;
}

export const PublicEnquiryForm: React.FC<PublicEnquiryFormProps> = ({
  onBackToLanding,
  onOpenAppLeads,
}) => {
  const { db, addLead } = useStudio();
  const [coupleName, setCoupleName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [email, setEmail] = useState('');
  const [weddingDate, setWeddingDate] = useState('2026-12-18');
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState(350000);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    'Haldi',
    'Sangeet',
    'Wedding',
    'Reception',
  ]);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const eventOptions = [
    'Pre-Wedding Shoot',
    'Engagement',
    'Haldi',
    'Mehendi',
    'Sangeet',
    'Wedding / Muhurtham',
    'Reception',
    'Afterparty',
  ];

  const toggleEvent = (ev: string) => {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coupleName.trim()) return;

    addLead({
      coupleName: coupleName.trim(),
      phone: phone.trim(),
      email: email.trim() || 'couple@example.com',
      weddingDate,
      city: city.trim() || 'Bengaluru',
      venue: venue.trim() || 'Luxury Resort',
      eventsCount: selectedEvents.length || 3,
      eventsRequested: selectedEvents,
      estimatedBudget: Number(estimatedBudget) || 300000,
      quotedAmount: Number(estimatedBudget) || 300000,
      source: 'Website Form',
      assignedTo: db.studio.ownerName,
      notes: notes.trim() || 'Submitted via public wedding enquiry form.',
    });

    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-[#F5F3EF] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBackToLanding}
            className="text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Landing Page
          </button>
          <button
            onClick={onOpenAppLeads}
            className="text-xs text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
          >
            View in Studio Leads Inbox →
          </button>
        </div>

        <div className="p-6 sm:p-10 rounded-3xl bg-[#13131A] border border-white/10 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold mb-3">
              <Camera className="w-3.5 h-3.5" /> {db.studio.studioName}
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif-editorial text-white mb-2">
              Tell us about your wedding
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">
              Fill out your event dates & vision below. You'll receive an instant WhatsApp
              acknowledgment and a custom quote from our studio.
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-8 space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-serif-editorial text-white">
                Thank you, {coupleName}! ✨
              </h2>
              <p className="text-sm text-zinc-300 max-w-md mx-auto">
                Your enquiry has landed directly inside <b>{db.studio.studioName}'s</b> LensPod
                inbox, and an automated WhatsApp confirmation has been dispatched to <b>{phone}</b>.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={onOpenAppLeads}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold cursor-pointer"
                >
                  Open Studio Leads Inbox to Convert This Lead →
                </button>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setCoupleName('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Couple Names *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Tara & Siddharth"
                    value={coupleName}
                    onChange={(e) => setCoupleName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    WhatsApp Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98450 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Primary Wedding Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Wedding City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Jaipur / Coorg"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Venue / Hotel Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Fairmont Jaipur"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-2">
                  Select Functions to Cover ({selectedEvents.length} selected)
                </label>
                <div className="flex flex-wrap gap-2">
                  {eventOptions.map((ev) => {
                    const active = selectedEvents.includes(ev);
                    return (
                      <button
                        type="button"
                        key={ev}
                        onClick={() => toggleEvent(ev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-black font-semibold'
                            : 'bg-white/5 text-zinc-300 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {ev}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Estimated Photography Budget: <b>{formatINR(estimatedBudget)}</b>
                  </label>
                  <input
                    type="range"
                    min={100000}
                    max={1000000}
                    step={25000}
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="couple@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Tell us about your vibe & story
                </label>
                <textarea
                  rows={3}
                  placeholder="We love warm candid moments, documentary storytelling, and want a high-energy Sangeet aftermovie..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition cursor-pointer"
              >
                <Send className="w-4 h-4" /> Submit Wedding Enquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
