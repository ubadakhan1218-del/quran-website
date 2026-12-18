import { currentUser, json } from "@/lib/auth";

export const dynamic = "force-dynamic";

type EditionAyah = { numberInSurah: number; text?: string; audio?: string };
type Edition = { ayahs?: EditionAyah[] };

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ surah: string }> },
) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const { surah } = await params;
  const number = Number(surah);
  if (!Number.isInteger(number) || number < 1 || number > 114) {
    return json({ error: "Surah must be a number between 1 and 114." }, 400);
  }

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${number}/editions/quran-uthmani,en.sahih,ar.mahermuaiqly`,
      { next: { revalidate: 86400 } },
    );
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    const payload = (await res.json()) as { data?: [Edition, Edition, Edition] };
    const arabic = payload.data?.[0]?.ayahs;
    const translation = payload.data?.[1]?.ayahs;
    const audio = payload.data?.[2]?.ayahs;
    if (!arabic || !translation || !audio) throw new Error("Unexpected upstream payload");

    const verses = arabic.map((ayah, i) => ({
      numberInSurah: ayah.numberInSurah,
      arabic: (ayah.text ?? "").replace(/^\uFEFF/, ""),
      translation: translation[i]?.text ?? "",
      audio: audio[i]?.audio ?? null,
    }));

    return json({ surah: number, verses });
  } catch {
    return json({ error: "Could not load this surah right now. Please try again." }, 502);
  }
}
