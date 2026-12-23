import React, { useState } from "react";
import { ArrowLeftRight, Camera, Trash2, Upload } from "lucide-react";
import { compressImageToDataUrl } from "../db/storage";
import type { DailyLog, PhotoPose, PhysiquePhoto, UserSettings } from "../types";

interface PhysiqueTabProps {
  photos: PhysiquePhoto[];
  logs: DailyLog[];
  settings: UserSettings;
  onAddPhoto: (photo: PhysiquePhoto) => Promise<void>;
  onDeletePhoto: (id: string) => Promise<void>;
}

export const PhysiqueTab: React.FC<PhysiqueTabProps> = ({
  photos,
  logs,
  settings,
  onAddPhoto,
  onDeletePhoto,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const latestLog = logs[logs.length - 1];

  const [date, setDate] = useState(todayStr);
  const [pose, setPose] = useState<PhotoPose>("Front");
  const [weightKg, setWeightKg] = useState<string>(
    latestLog?.weightKg ? String(latestLog.weightKg) : String(settings.startWeightKg)
  );
  const [waistCm, setWaistCm] = useState<string>(
    latestLog?.waistCm ? String(latestLog.waistCm) : ""
  );
  const [note, setNote] = useState("");
  const [uploading, setUploading] = useState(false);

  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { dataUrl, sizeKb } = await compressImageToDataUrl(file, 1080, 0.78);
      await onAddPhoto({
        id: `${date}-${pose}-${Date.now()}`,
        date,
        pose,
        weightKg: weightKg ? Number(weightKg) : null,
        waistCm: waistCm ? Number(waistCm) : null,
        dataUrl,
        sizeKb,
        note: note.trim(),
      });
      setNote("");
      e.target.value = "";
    } finally {
      setUploading(false);
    }
  };

  const leftPhoto = photos.find((p) => p.id === leftId) ?? photos[photos.length - 1];
  const rightPhoto = photos.find((p) => p.id === rightId) ?? photos[0];

  const weightDelta =
    leftPhoto?.weightKg != null && rightPhoto?.weightKg != null
      ? Number((rightPhoto.weightKg - leftPhoto.weightKg).toFixed(1))
      : null;

  const waistDelta =
    leftPhoto?.waistCm != null && rightPhoto?.waistCm != null
      ? Number((rightPhoto.waistCm - leftPhoto.waistCm).toFixed(1))
      : null;

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <section className="app-surface rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Camera className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Private Progress Photo Vault (Stored Locally in IndexedDB)
          </h2>
          <p className="text-xs text-muted-token mt-1">
            Photos are auto-compressed on your device (typically 100–250 KB) and never uploaded to any server. Check in relaxed morning lighting every 2 weeks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label htmlFor="ph-date" className="block text-xs text-muted-token mb-1">Photo Date</label>
            <input id="ph-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ph-pose" className="block text-xs text-muted-token mb-1">Pose</label>
            <select id="ph-pose" value={pose} onChange={(e) => setPose(e.target.value as PhotoPose)} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm">
              <option value="Front">Front (Relaxed)</option>
              <option value="Side">Side</option>
              <option value="Back">Back (V-Taper)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ph-wt" className="block text-xs text-muted-token mb-1">Weight (kg)</label>
            <input id="ph-wt" type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ph-wst" className="block text-xs text-muted-token mb-1">Waist (cm)</label>
            <input id="ph-wst" type="number" step="0.1" placeholder="95" value={waistCm} onChange={(e) => setWaistCm(e.target.value)} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ph-note" className="block text-xs text-muted-token mb-1">Note</label>
            <input id="ph-note" type="text" placeholder="Week 4 check-in" value={note} onChange={(e) => setNote(e.target.value)} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
        </div>

        <div>
          <label
            htmlFor="ph-file"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium cursor-pointer transition"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            {uploading ? "Compressing & Saving..." : "Select / Take Photo"}
          </label>
          <input
            id="ph-file"
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      </section>

      {/* Side-by-Side Comparison */}
      {photos.length >= 2 && leftPhoto && rightPhoto && (
        <section className="app-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-sky-400" aria-hidden="true" />
              Side-by-Side Comparison
            </h2>
            <div className="text-xs font-semibold flex gap-4">
              {weightDelta !== null && (
                <span className={weightDelta <= 0 ? "text-emerald-400" : "text-amber-400"}>
                  Weight change: {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                </span>
              )}
              {waistDelta !== null && (
                <span className={waistDelta <= 0 ? "text-emerald-400" : "text-amber-400"}>
                  Waist change: {waistDelta > 0 ? `+${waistDelta}` : waistDelta} cm
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Before / Earlier", photo: leftPhoto, val: leftPhoto.id, setter: setLeftId },
              { label: "Latest / Target", photo: rightPhoto, val: rightPhoto.id, setter: setRightId },
            ].map((slot) => (
              <div key={slot.label} className="space-y-2">
                <select
                  aria-label={`Select ${slot.label} photo`}
                  value={slot.val}
                  onChange={(e) => slot.setter(e.target.value)}
                  className="w-full app-muted border border-token rounded-xl px-3 py-2 text-xs"
                >
                  {photos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.date} · {p.pose} {p.weightKg ? `(${p.weightKg} kg)` : ""}
                    </option>
                  ))}
                </select>
                <div className="aspect-[3/4] w-full rounded-xl overflow-hidden app-muted border border-token">
                  <img
                    src={slot.photo.dataUrl}
                    alt={`${slot.photo.pose} physique progress check-in from ${slot.photo.date}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-muted-token">
                  {slot.photo.date} · {slot.photo.pose}
                  {slot.photo.weightKg ? ` · ${slot.photo.weightKg} kg` : ""}
                  {slot.photo.waistCm ? ` · ${slot.photo.waistCm} cm waist` : ""}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      <section className="app-surface rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-semibold">
          Saved Check-In Gallery ({photos.length})
        </h2>
        {photos.length === 0 ? (
          <p className="text-sm text-muted-token py-8 text-center">
            No photos yet. Take 3 relaxed photos (Front, Side, Back) on Day 1 to start your baseline.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {photos.map((p) => (
              <article key={p.id} className="app-muted rounded-xl overflow-hidden border border-token">
                <div className="aspect-[3/4] w-full bg-slate-900">
                  <img
                    src={p.dataUrl}
                    alt={`${p.pose} physique photo recorded on ${p.date}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">
                      {p.date} · {p.pose}
                    </p>
                    <p className="text-xs text-muted-token">
                      {p.weightKg ? `${p.weightKg} kg` : "—"}
                      {p.waistCm ? ` · ${p.waistCm} cm` : ""} · {p.sizeKb} KB
                    </p>
                    {p.note && <p className="text-xs mt-1">{p.note}</p>}
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${p.pose} photo from ${p.date}`}
                    onClick={() => onDeletePhoto(p.id)}
                    className="p-1.5 rounded-lg text-muted-token hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
