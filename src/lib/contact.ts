/** Where demo requests and general questions go. */
export const CONTACT_EMAIL = "hello@compliancework.in";

const DEMO_SUBJECT = "FirmOps demo request";
const DEMO_BODY = "Hi FirmOps team,\n\nI'd like to request a demo for our CA firm.\n\nFirm name: \nCity: \n";

/**
 * RFC 6068 asks for line breaks in a mailto body to be sent as CRLF (%0D%0A);
 * some desktop mail clients drop bare LF breaks and run the lines together.
 */
function toCrlf(text: string): string {
  return text.replace(/\r\n|\r|\n/g, "\r\n");
}

/** mailto: link with an encoded subject and body, so the address is only defined once. */
export function mailtoLink(subject?: string, body?: string, email: string = CONTACT_EMAIL): string {
  const params = [
    // A subject is a single header line, so any break in it becomes a space.
    subject ? `subject=${encodeURIComponent(subject.replace(/[\r\n]+/g, " "))}` : "",
    body ? `body=${encodeURIComponent(toCrlf(body))}` : "",
  ].filter(Boolean);
  return `mailto:${email}${params.length ? `?${params.join("&")}` : ""}`;
}

/** Pre-filled demo request email used by the closing call to action. */
export const DEMO_MAILTO = mailtoLink(DEMO_SUBJECT, DEMO_BODY);
