const BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


async function request(path, options, failureMessage) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error(
      "Can't reach the DataSense AI server. Check that the backend is running."
    );
  }

  if (!response.ok) {
    // Prefer the server's own explanation (e.g. "File is too large…")
    // when it sends a plain-text detail; validation errors are lists.
    const detail = await response
      .json()
      .then((body) => body?.detail)
      .catch(() => null);
    throw new Error(typeof detail === "string" ? detail : failureMessage);
  }

  return response.json();
}


export function uploadDataset(file) {
  const formData = new FormData();
  formData.append("file", file);

  return request(
    "/upload/",
    { method: "POST", body: formData },
    "Couldn't read that file. Make sure it's a valid CSV or Excel file."
  );
}


export function getSchema(sessionId) {
  return request(
    `/schema/${sessionId}`,
    undefined,
    "Couldn't load the dataset's columns."
  );
}


export function chat(sessionId, message) {
  return request(
    "/chat/",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        follow_up_question: message,
      }),
    },
    "Something went wrong answering that. If it was an AI question, check the Gemini API key on the server."
  );
}


export function getPreview(sessionId, rows = 5) {
  return request(
    `/preview/${sessionId}?rows=${rows}`,
    undefined,
    "Couldn't load a preview of the dataset."
  );
}
