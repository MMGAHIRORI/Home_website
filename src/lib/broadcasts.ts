import { parseYouTubeId, type LiveKathaData, type LiveKathaEntry } from "./live-stream";

type Details = {actualStartTime?: string; actualEndTime?: string; scheduledStartTime?: string};
type Video = { id:string; liveStreamingDetails?: Details; status?: {privacyStatus?: string} };

function videoId(row: LiveKathaEntry) {
  return row.platform === "youtube" ? parseYouTubeId(row.streamUrl) || parseYouTubeId(row.streamId) : null;
}

export function withVideoStatus(row: LiveKathaEntry, video: Video): LiveKathaEntry {
  const details = video.liveStreamingDetails;
  if (!details) return {...row, status:"scheduled"};
  const scheduledAt = details.actualStartTime || details.scheduledStartTime;
  const id = videoId(row);
  if (!id) return row;
  return {
    ...row, streamId:id,
    streamUrl:"https://www.youtube.com/watch?v=" + id,
    scheduledAt: scheduledAt && Number.isFinite(Date.parse(scheduledAt)) ? scheduledAt : row.scheduledAt,
    status: details.actualEndTime ? "ended" : details.actualStartTime ? "live" : "scheduled",
  };
}

// Only look up videos explicitly published by the Ashram. A scheduled time
// alone is never proof that a broadcast started.
export async function refreshVideos(rows: LiveKathaEntry[]): Promise<LiveKathaEntry[]> {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return rows;
  const ids = [...new Set(rows.filter(r => r.status !== "ended").map(videoId).filter((id): id is string => !!id))];
  if (!ids.length) return rows;
  const checked = new Map<string,Video | null>();
  for (let offset = 0; offset < ids.length; offset += 50) {
    const batch = ids.slice(offset,offset+50);
    const params = new URLSearchParams({part:"liveStreamingDetails,status",id:batch.join(","),key});
    try {
      const response = await fetch("https://www.googleapis.com/youtube/v3/videos?" + params, {
        next:{revalidate:60}, signal:AbortSignal.timeout(4000),
      });
      if (!response.ok) break;
      const body = await response.json() as {items?:Video[]};
      if (!Array.isArray(body.items)) break;
      for (const id of batch) checked.set(id,null);
      for (const video of body.items) if (video.status?.privacyStatus !== "private") checked.set(video.id,video);
    } catch { break; }
  }
  return rows.flatMap(row => {
    const id = videoId(row);
    if (!id || row.status === "ended" || !checked.has(id)) return [row];
    const video = checked.get(id);
    return video ? [withVideoStatus(row,video)] : [];
  });
}

export function programmeFeed(entries: LiveKathaEntry[], now = Date.now()): LiveKathaData {
  const time = (row: LiveKathaEntry) => row.scheduledAt ? Date.parse(row.scheduledAt) : 0;
  const live = entries.find(e => e.status === "live" && e.streamUrl) ?? null;
  const scheduled = entries.filter(e => e.status === "scheduled" && (!time(e) || time(e) >= now - 6*3600000));
  const upcoming = scheduled.sort((a,b)=>(time(a) || Infinity) - (time(b) || Infinity));
  const previous = entries.filter(e=>e.status === "ended" && (e.recordingUrl || e.streamUrl))
    .sort((a,b)=>time(b)-time(a));
  return {entries,live,upcoming,previous,featured:live ?? upcoming[0] ?? previous[0] ?? null};
}

