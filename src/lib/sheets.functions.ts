import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({ url: z.string().min(10) });

export const fetchSheetCsv = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    const idMatch = data.url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!idMatch) throw new Error("That doesn't look like a Google Sheets URL.");
    const id = idMatch[1];
    const gidMatch = data.url.match(/[#&?]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : "0";

    const exportUrl = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
    const res = await fetch(exportUrl, { redirect: "follow" });
    const body = await res.text();

    if (!res.ok || body.trimStart().toLowerCase().startsWith("<!doctype html")) {
      throw new Error(
        "Could not read that sheet. Make sure link sharing is set to 'Anyone with the link can view'.",
      );
    }
    return { csv: body };
  });
