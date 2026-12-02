export type NasaMedia = {
  title: string;
  media_type: string;
  url: string;
  hdurl?: string;
  explanation: string;
  date: string;
};

type NasaApodBasic = Omit<NasaMedia, "url"> & {
  permalink: string;
  hdurl?: string;
};

function madridDateCode(date: Date): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Madrid",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Could not determine the current date in Europe/Madrid");
  }

  return `${year}${month}${day}`;
}

export async function fetchNasaApod(
  baseUrl = "https://science.nasa.gov/wp-json/wp/v2/apod-basic",
  date = new Date()
): Promise<NasaMedia> {
  const url = `${baseUrl}/${madridDateCode(date)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`NASA API returned error status: ${response.status}`);
  }

  const apod = (await response.json()) as NasaApodBasic;
  const mediaUrl = apod.media_type === "image" ? apod.hdurl : apod.permalink;

  if (!mediaUrl) {
    throw new Error(`NASA APOD ${apod.date} has no usable media URL`);
  }

  return {
    title: apod.title,
    media_type: apod.media_type,
    url: mediaUrl,
    hdurl: apod.hdurl,
    explanation: apod.explanation,
    date: apod.date,
  };
}
