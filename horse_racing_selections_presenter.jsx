import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Star, Plus, Trash2, Presentation, Search, Download, Crown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const starterRaces = [
  {
    id: crypto.randomUUID(),
    time: "13:35",
    meeting: "Newmarket",
    raceTitle: "Feature Handicap",
    going: "Good",
    distance: "7f",
    selections: [
      { horse: "ATM Hotshot", rank: 1, confidence: 72, odds: "4/1", reason: "Best distance profile, strong class angle, reliable recent figure." },
      { horse: "Class Edge", rank: 2, confidence: 61, odds: "6/1", reason: "Consistent sectional profile and positive jockey booking." },
      { horse: "Late Charger", rank: 3, confidence: 54, odds: "8/1", reason: "Place value if pace collapses late." }
    ]
  },
  {
    id: crypto.randomUUID(),
    time: "15:10",
    meeting: "Ascot",
    raceTitle: "Sprint Stakes",
    going: "Good to Firm",
    distance: "6f",
    selections: [
      { horse: "Speed Signal", rank: 1, confidence: 68, odds: "5/2", reason: "Top speed-versus-race-average and proven at trip." },
      { horse: "Drawn Right", rank: 2, confidence: 59, odds: "7/1", reason: "Strong draw/pace setup with each-way appeal." },
      { horse: "Sectional Star", rank: 3, confidence: 51, odds: "10/1", reason: "Useful closing sectionals, needs race to set up." }
    ]
  }
];

function confidenceLabel(value) {
  if (value >= 70) return "Strong";
  if (value >= 60) return "Solid";
  if (value >= 50) return "Each-way";
  return "Speculative";
}

function SelectionBadge({ rank }) {
  const label = rank === 1 ? "Win" : rank === 2 ? "Danger" : "Place";
  return (
    <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold bg-white/80">
      {rank === 1 ? <Crown className="mr-1 h-3.5 w-3.5" /> : <Star className="mr-1 h-3.5 w-3.5" />}
      {label}
    </span>
  );
}

export default function HorseRacingSelectionsPresenter() {
  const [races, setRaces] = useState(starterRaces);
  const [query, setQuery] = useState("");
  const [presentationMode, setPresentationMode] = useState(false);
  const [newRace, setNewRace] = useState({ time: "", meeting: "", raceTitle: "", going: "", distance: "" });

  const filteredRaces = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return races;
    return races.filter((race) =>
      [race.time, race.meeting, race.raceTitle, race.going, race.distance, ...race.selections.flatMap((s) => [s.horse, s.reason])]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [query, races]);

  const bestBet = useMemo(() => {
    return races
      .flatMap((race) => race.selections.map((selection) => ({ ...selection, race })))
      .sort((a, b) => b.confidence - a.confidence)[0];
  }, [races]);

  function addRace() {
    if (!newRace.time || !newRace.meeting) return;
    setRaces((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        ...newRace,
        selections: [
          { horse: "", rank: 1, confidence: 60, odds: "", reason: "" },
          { horse: "", rank: 2, confidence: 52, odds: "", reason: "" },
          { horse: "", rank: 3, confidence: 45, odds: "", reason: "" }
        ]
      }
    ]);
    setNewRace({ time: "", meeting: "", raceTitle: "", going: "", distance: "" });
  }

  function updateSelection(raceId, index, key, value) {
    setRaces((prev) =>
      prev.map((race) =>
        race.id === raceId
          ? {
              ...race,
              selections: race.selections.map((selection, i) =>
                i === index ? { ...selection, [key]: key === "confidence" ? Number(value) : value } : selection
              )
            }
          : race
      )
    );
  }

  function updateRace(raceId, key, value) {
    setRaces((prev) => prev.map((race) => (race.id === raceId ? { ...race, [key]: value } : race)));
  }

  function deleteRace(raceId) {
    setRaces((prev) => prev.filter((race) => race.id !== raceId));
  }

  return (
    <div className="min-h-screen bg-neutral-100 p-4 text-neutral-900 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold">
                <Trophy className="mr-2 h-4 w-4" /> ATM Racing Presenter
              </div>
              <h1 className="text-3xl font-black tracking-tight md:text-5xl">Horse Racing Selections Dashboard</h1>
              <p className="mt-3 max-w-2xl text-neutral-600">
                Build a clean race-by-race presentation of your top 3 selections, confidence ratings, odds, and analyst notes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setPresentationMode((v) => !v)} className="rounded-2xl">
                <Presentation className="mr-2 h-4 w-4" /> {presentationMode ? "Edit Mode" : "Presentation Mode"}
              </Button>
              <Button variant="outline" onClick={() => window.print()} className="rounded-2xl">
                <Download className="mr-2 h-4 w-4" /> Export / Print
              </Button>
            </div>
          </div>
        </motion.header>

        {bestBet && (
          <Card className="overflow-hidden rounded-[2rem] border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="grid gap-0 md:grid-cols-[1.1fr_2fr]">
                <div className="bg-neutral-900 p-6 text-white md:p-8">
                  <p className="text-sm font-semibold uppercase tracking-widest text-neutral-300">Hotshot Bet of the Day</p>
                  <h2 className="mt-3 text-4xl font-black">{bestBet.horse}</h2>
                  <p className="mt-2 text-neutral-300">
                    {bestBet.race.time} · {bestBet.race.meeting} · {bestBet.race.distance}
                  </p>
                </div>
                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <SelectionBadge rank={1} />
                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold">{bestBet.confidence}% confidence</span>
                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-semibold">Odds: {bestBet.odds || "—"}</span>
                  </div>
                  <p className="mt-4 text-lg text-neutral-700">{bestBet.reason}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!presentationMode && (
          <Card className="rounded-[2rem] border-0 shadow-sm print:hidden">
            <CardContent className="space-y-4 p-5 md:p-6">
              <div className="grid gap-3 md:grid-cols-6">
                <input className="rounded-2xl border p-3" placeholder="Time" value={newRace.time} onChange={(e) => setNewRace({ ...newRace, time: e.target.value })} />
                <input className="rounded-2xl border p-3" placeholder="Meeting" value={newRace.meeting} onChange={(e) => setNewRace({ ...newRace, meeting: e.target.value })} />
                <input className="rounded-2xl border p-3 md:col-span-2" placeholder="Race title" value={newRace.raceTitle} onChange={(e) => setNewRace({ ...newRace, raceTitle: e.target.value })} />
                <input className="rounded-2xl border p-3" placeholder="Going" value={newRace.going} onChange={(e) => setNewRace({ ...newRace, going: e.target.value })} />
                <input className="rounded-2xl border p-3" placeholder="Distance" value={newRace.distance} onChange={(e) => setNewRace({ ...newRace, distance: e.target.value })} />
              </div>
              <Button onClick={addRace} className="rounded-2xl"><Plus className="mr-2 h-4 w-4" /> Add Race</Button>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center gap-3 rounded-[2rem] bg-white p-4 shadow-sm print:hidden">
          <Search className="h-5 w-5 text-neutral-400" />
          <input
            className="w-full bg-transparent outline-none"
            placeholder="Search by horse, meeting, note, going..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="grid gap-6">
          {filteredRaces.map((race) => (
            <motion.div key={race.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-[2rem] border-0 shadow-sm">
                <CardContent className="p-5 md:p-7">
                  <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="grid gap-2 md:grid-cols-5 md:items-center">
                      {presentationMode ? (
                        <>
                          <h2 className="text-3xl font-black md:col-span-2">{race.time} {race.meeting}</h2>
                          <p className="text-neutral-600 md:col-span-3">{race.raceTitle} · {race.going} · {race.distance}</p>
                        </>
                      ) : (
                        <>
                          <input className="rounded-2xl border p-3 font-bold" value={race.time} onChange={(e) => updateRace(race.id, "time", e.target.value)} />
                          <input className="rounded-2xl border p-3 font-bold" value={race.meeting} onChange={(e) => updateRace(race.id, "meeting", e.target.value)} />
                          <input className="rounded-2xl border p-3" value={race.raceTitle} onChange={(e) => updateRace(race.id, "raceTitle", e.target.value)} />
                          <input className="rounded-2xl border p-3" value={race.going} onChange={(e) => updateRace(race.id, "going", e.target.value)} />
                          <input className="rounded-2xl border p-3" value={race.distance} onChange={(e) => updateRace(race.id, "distance", e.target.value)} />
                        </>
                      )}
                    </div>
                    {!presentationMode && (
                      <Button variant="outline" onClick={() => deleteRace(race.id)} className="rounded-2xl">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </Button>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {race.selections.map((selection, index) => (
                      <div key={selection.rank} className="rounded-[1.5rem] border bg-neutral-50 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <SelectionBadge rank={selection.rank} />
                          <span className="text-sm font-bold text-neutral-500">#{selection.rank}</span>
                        </div>
                        {presentationMode ? (
                          <>
                            <h3 className="text-2xl font-black">{selection.horse || `Selection ${selection.rank}`}</h3>
                            <div className="mt-3 h-3 overflow-hidden rounded-full bg-neutral-200">
                              <div className="h-full rounded-full bg-neutral-900" style={{ width: `${selection.confidence}%` }} />
                            </div>
                            <p className="mt-2 text-sm font-semibold">{selection.confidence}% · {confidenceLabel(selection.confidence)} · {selection.odds || "No odds"}</p>
                            <p className="mt-4 text-neutral-700">{selection.reason}</p>
                          </>
                        ) : (
                          <div className="space-y-3">
                            <input className="w-full rounded-2xl border p-3 font-bold" placeholder="Horse" value={selection.horse} onChange={(e) => updateSelection(race.id, index, "horse", e.target.value)} />
                            <div className="grid grid-cols-2 gap-3">
                              <input className="rounded-2xl border p-3" placeholder="Odds" value={selection.odds} onChange={(e) => updateSelection(race.id, index, "odds", e.target.value)} />
                              <input className="rounded-2xl border p-3" type="number" min="0" max="100" placeholder="Confidence" value={selection.confidence} onChange={(e) => updateSelection(race.id, index, "confidence", e.target.value)} />
                            </div>
                            <textarea className="min-h-28 w-full rounded-2xl border p-3" placeholder="Reason / analyst note" value={selection.reason} onChange={(e) => updateSelection(race.id, index, "reason", e.target.value)} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
