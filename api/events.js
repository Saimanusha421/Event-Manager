import { get, put } from "@vercel/blob";

const FILE_NAME = "event-manager/events.json";

async function readEvents() {
  const result = await get(FILE_NAME, {
    access: "private"
  });

  if (!result) return [];

  const response = new Response(result.stream);
  const data = await response.json();

  return Array.isArray(data) ? data : [];
}

async function saveEvents(events) {
  await put(FILE_NAME, JSON.stringify(events, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json"
  });
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method === "GET") {
    try {
      return response.status(200).json(await readEvents());
    } catch (error) {
      console.error(error);
      return response.status(500).json({ message: "Unable to load events." });
    }
  }

  if (request.method === "PUT") {
    try {
      const events = request.body?.events;
      if (!Array.isArray(events)) {
        return response.status(400).json({ message: "Expected an events array." });
      }

      await saveEvents(events);
      return response.status(200).json({ message: "Events saved successfully." });
    } catch (error) {
      console.error(error);
      return response.status(500).json({
        message: "Unable to save events. Check your Vercel Blob configuration."
      });
    }
  }

  response.setHeader("Allow", "GET, PUT");
  return response.status(405).json({ message: "Method not allowed." });
}
