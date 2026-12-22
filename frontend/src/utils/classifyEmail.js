// Calls your existing Django /api/email-check/ endpoint.
// Same endpoint and response shape used by the manual EmailCheck page.
export async function classifyEmailText(emailText) {
  const response = await fetch("http://127.0.0.1:8000/api/email-check/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email_text: emailText }),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || "Classification failed");
  }

  // { verdict: "Spam" | "Suspicious" | "Not Spam", spam: 0-100, legitimate: 0-100 }
  return data;
}
