import { useState } from "react";
import { Location } from "../types";
import { Compass, Search, Heart, Wifi, Check, AlertCircle, Bookmark, Layers, Monitor, PlayCircle, BookOpen } from "lucide-react";

interface LocationExplorerProps {
  locations: Location[];
  onUpdateLocationStatus: (id: string, status: Location["availability"]) => void;
}

export default function LocationExplorer({
  locations,
  onUpdateLocationStatus
}: LocationExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sizeFilter, setSizeFilter] = useState<string>("any");
  const [noiseFilter, setNoiseFilter] = useState<string>("any");
  const [selectedLoc, setSelectedLoc] = useState<Location | null>(null);
  const [favs, setFavs] = useState<string[]>([]);
  const [bookedStatus, setBookedStatus] = useState<{ [id: string]: boolean }>({});

  const filterSpots = () => {
    return locations.filter(loc => {
      const matchSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          loc.building.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchSize = sizeFilter === "any" ||
                        (sizeFilter === "small" && loc.capacity <= 4) ||
                        (sizeFilter === "medium" && loc.capacity > 4 && loc.capacity <= 6) ||
                        (sizeFilter === "large" && loc.capacity > 6);

      const matchNoise = noiseFilter === "any" || loc.noise === noiseFilter;

      return matchSearch && matchSize && matchNoise;
    });
  };

  const toggleFav = (id: string) => {
    setFavs(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const handleBookSpot = (id: string) => {
    setBookedStatus(prev => ({ ...prev, [id]: true }));
    onUpdateLocationStatus(id, "Booked");
  };

  const handleFreeSpot = (id: string) => {
    setBookedStatus(prev => ({ ...prev, [id]: false }));
    onUpdateLocationStatus(id, "Available");
  };

  const filtered = filterSpots();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters and List Sidebar */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 text-[#1A237E] font-bold text-sm">
            <Search className="w-5 h-5 text-[#1A237E]" />
            <span>Search Study Spots</span>
          </div>

          <div className="space-y-3.5">
            <div>
              <input
                type="text"
                placeholder="Search by building name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#1A237E] font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">Capacity Limit</label>
              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 bg-white rounded-xl outline-none focus:ring-2 focus:ring-[#1A237E]"
              >
                <option value="any">Any Capacity</option>
                <option value="small">Small Pod (2-4 students)</option>
                <option value="medium">Medium Room (5-6 students)</option>
                <option value="large">Seminar Zone (7+ students)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">Study Noise Profile</label>
              <select
                value={noiseFilter}
                onChange={(e) => setNoiseFilter(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 bg-white rounded-xl outline-none focus:ring-2 focus:ring-[#1A237E]"
              >
                <option value="any">Any Acoustic</option>
                <option value="silent">Silent Study Core</option>
                <option value="moderate">Moderate Discussion Permitted</option>
                <option value="collaborative">Brainstorming & Group Work</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Bento Box Results map */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h5 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#1A237E]" />
              Interactive Campus Study Locations Map
            </h5>
            <span className="text-xs text-slate-500">{filtered.length} locations matching criteria</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Map Simulator Panel */}
            <div className="md:col-span-1 bg-slate-100 border border-slate-200 p-4 rounded-2xl flex flex-col justify-between min-h-[300px]">
              <div>
                <p className="font-bold text-xs text-slate-700 flex items-center gap-1">
                  <Bookmark className="w-4 h-4 text-[#1A237E]" />
                  Visual Campus Grid Pinpoints
                </p>
                <p className="text-[10px] text-slate-500 leading-tight">Interactive layout of current study rooms mapped relative to main quad.</p>
              </div>

              {/* Grid Simulator */}
              <div className="grid grid-cols-3 gap-2 bg-white/70 p-3.5 rounded-xl border border-slate-250 my-4 text-center font-mono">
                <div 
                  onClick={() => setSelectedLoc(filtered[0] || locations[0])}
                  className="bg-[#1A237E]/10 hover:bg-[#1A237E]/20 text-[#1A237E] p-2 text-sm rounded-lg cursor-pointer"
                  title="North - Library Core"
                >
                  🏢 <span className="block text-[8px] text-[#1A237E]">North</span>
                </div>
                <div className="bg-slate-50 text-slate-300 p-2 text-sm rounded-lg select-none">
                  🌲 <span className="block text-[8px] text-slate-400">Quad</span>
                </div>
                <div 
                  onClick={() => setSelectedLoc(filtered[1] || locations[1])}
                  className="bg-[#FFB300]/15 hover:bg-[#FFB300]/25 text-amber-800 p-2 text-sm rounded-lg cursor-pointer"
                  title="East - Engineering Center"
                >
                  🏗️ <span className="block text-[8px] text-amber-800">East</span>
                </div>
                <div 
                  onClick={() => setSelectedLoc(filtered[2] || locations[2])}
                  className="bg-emerald-100 hover:bg-emerald-200 p-2 text-sm rounded-lg cursor-pointer cursor-help text-emerald-800"
                >
                  🤫 <span className="block text-[8px] text-emerald-700">Silence</span>
                </div>
                <div className="bg-slate-50 text-slate-300 p-2 text-sm rounded-lg select-none">
                   fountain
                </div>
                <div 
                  onClick={() => setSelectedLoc(filtered[4] || locations[4])}
                  className="bg-[#1A237E]/10 hover:bg-[#1A237E]/20 text-[#1A237E] p-2 text-sm rounded-lg cursor-pointer cursor-help"
                >
                  🔬 <span className="block text-[8px] text-[#1A237E]">Science</span>
                </div>
              </div>

              <div className="bg-[#1A237E]/5 border border-[#1A237E]/10 p-2.5 rounded-xl text-[10px] text-[#1A237E] leading-normal font-sans">
                💡 <span className="font-semibold">Quick-tip:</span> Click any highlighted block in the Quad map to instantly view amenities details.
              </div>
            </div>

            {/* List and Detailed Space view */}
            <div className="md:col-span-2 space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <div className="bg-white p-12 text-center text-slate-400 rounded-2xl border border-dashed border-slate-200">
                  <AlertCircle className="w-8 h-8 text-[#1A237E]/40 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-600">No Campus Spaces Match</p>
                  <p className="text-xs pt-1">Try clearing filters or adjusting your size selections.</p>
                </div>
              ) : (
                filtered.map(loc => {
                  const isFav = favs.includes(loc.id);
                  const isAvailable = loc.availability === "Available";
                  const isBookedSim = bookedStatus[loc.id] || loc.availability === "Booked";

                  return (
                    <div 
                      key={loc.id}
                      onClick={() => setSelectedLoc(loc)}
                      className={`p-4 rounded-xl border transition-all text-left flex flex-col justify-between relative cursor-pointer ${
                        selectedLoc?.id === loc.id 
                          ? "border-[#1A237E] bg-[#1A237E]/5 shadow-xs" 
                          : "border-slate-200 bg-white hover:border-slate-355"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-2.5">
                          <span className="text-2xl p-1.5 bg-slate-50 rounded-lg border border-slate-200">{loc.mapEmoji}</span>
                          <div>
                            <h6 className="font-bold text-xs text-slate-800">{loc.name}</h6>
                            <p className="text-[10px] text-slate-400 leading-tight">{loc.building}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFav(loc.id);
                            }}
                            className={`p-1.5 hover:bg-slate-100 rounded-lg transition cursor-pointer ${
                              isFav ? "text-rose-500" : "text-slate-300"
                            }`}
                          >
                            <Heart className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                      </div>

                      {/* Amenities Icons */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-3.5">
                        {loc.amenities.map(amen => (
                          <span key={amen} className="bg-slate-50 border border-slate-250 text-[9px] text-slate-500 font-medium px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5 text-[#1A237E]" /> {amen}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-150 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-medium">Acoustic: <span className="font-bold text-slate-700 capitalize">{loc.noise}</span></span>
                        
                        <div className="flex items-center gap-1.5">
                          {isBookedSim ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFreeSpot(loc.id);
                              }}
                              className="text-[#1A237E] bg-[#FFB300]/25 hover:bg-[#FFB300]/35 border border-[#FFB300]/40 font-bold px-3 py-1.5 rounded-lg pointer-events-auto cursor-pointer text-xs"
                            >
                              Check-In / Free Room
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBookSpot(loc.id);
                              }}
                              className="text-white bg-[#1A237E] hover:bg-[#121856] font-bold px-3 py-1.5 rounded-lg pointer-events-auto cursor-pointer text-xs"
                            >
                              Simulate Booking Link
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
