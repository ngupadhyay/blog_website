import { site } from "@/site";

export function PostDate({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()}>
      {new Intl.DateTimeFormat(site.locale, { dateStyle: "medium", timeZone: site.timeZone }).format(date)}
    </time>
  );
}
