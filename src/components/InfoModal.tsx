import { motion, AnimatePresence } from "motion/react";
import { X, BookOpen, HardHat, ShieldCheck, Compass } from "lucide-react";

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InfoModal({ isOpen, onClose }: InfoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-2xl focus:outline-none text-slate-800"
            id="info-modal-container"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <HardHat className="h-5 w-5 text-emerald-600" />
                <h3 className="font-sans font-bold text-lg text-slate-900 tracking-tight">
                  Pakistan Mining Districts & Geology
                </h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
                id="close-modal-btn"
                aria-label="Close information modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="max-h-[70vh] overflow-y-auto p-6 space-y-6 text-sm text-slate-600 leading-relaxed scrollbar-thin">
              {/* Geologic Belts Summary */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-slate-850 font-bold">
                  <Compass className="h-4 w-4 text-emerald-600 font-bold animate-none" />
                  <h4>Core Geological Formations & Terranes</h4>
                </div>
                <p className="text-slate-500 text-xs sm:text-sm">
                  Pakistan possesses an exceptionally diverse and high-value mineral distribution, formed by millions of years of intense tectonic activity including the crash of the Indian Plate into the Eurasian Plate:
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/60">
                    <div className="font-bold text-slate-850 mb-1">Chagai / Tethyan Metal Belt</div>
                    <p className="text-slate-500">
                      Located in Balochistan, hosts world-class copper and gold porphyry deposits (Reko Diq, Saindak). Forms part of the Tethyan magmatic arc extending across Europe and Asia.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/60">
                    <div className="font-bold text-slate-850 mb-1">Pre-Cambrian Salt Range</div>
                    <p className="text-slate-500">
                      Located in northern Punjab (Khewra, Warcha), holding billions of tons of crystalline rock salt. Created by ancient marine evaporites uplifted by collision forces.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/60">
                    <div className="font-bold text-slate-850 mb-1">Thar Desert Coal Basin</div>
                    <p className="text-slate-500">
                      Located in Sindh, featuring one of the largest lignite basins on Earth. It is a critical fuel reservoir that guarantees long-term base power for the national electric grid.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/60">
                    <div className="font-bold text-slate-850 mb-1">Suleiman & Zhob Ophiolite corridor</div>
                    <p className="text-slate-500">
                      Hosts heavy sub-surface chromite and lead-zinc layers. Formed of ancient ocean crust thrust upward during continental plate folding.
                    </p>
                  </div>
                </div>
              </section>

              {/* Regulatory Authorities */}
              <section className="space-y-2">
                <div className="flex items-center gap-2 text-slate-850 font-bold">
                  <BookOpen className="h-4 w-4 text-emerald-600 animate-none" />
                  <h4>Sourced Repositories & Agencies</h4>
                </div>
                <p className="text-slate-500 text-xs sm:text-sm">
                  The geographical coordinate projections, reserve estimations, and extraction methodologies featured in this atlas are modeled from official releases and research libraries of:
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pl-5 list-disc text-xs text-slate-500">
                  <li>Geological Survey of Pakistan (GSP)</li>
                  <li>Pakistan Mineral Development Corporation (PMDC)</li>
                  <li>Sindh Engro Coal Mining Company (SECMC)</li>
                  <li>Balochistan Mineral Development Department</li>
                  <li>Punjab Mineral Company (PMC)</li>
                  <li>International Joint Ventures (Barrick Gold Corp / MCC Corp)</li>
                </ul>
              </section>

              {/* Purpose & Community */}
              <section className="p-4 rounded-xl bg-slate-50 border border-slate-205 text-slate-700 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-850">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 select-none" />
                  <h4>National Industrial Integration</h4>
                </div>
                <p className="text-xs text-slate-500 leading-normal">
                  Beyond pure extraction, modern mining complexes in Pakistan are heavily integrated with sustainable localized community schemes—such as drinking water filtration loops, hospitals in the Chagai desert, and educational training models empowering Thari women to drive giant heavy machinery.
                </p>
              </section>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex justify-end">
              <button
                onClick={onClose}
                className="rounded-lg bg-emerald-600 px-5 py-2 font-sans font-bold text-sm text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors cursor-pointer"
                id="modal-understand-btn"
              >
                Enter Atlas
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
