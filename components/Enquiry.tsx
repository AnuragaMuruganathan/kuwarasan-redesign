"use client";
import { WHATSAPP } from "@/lib/content";

export default function Enquiry() {
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = `Hello Kuwarasan, I am ${f.get("name")} (${f.get("email")}).\n\n${f.get("message")}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }
  return (
    <form className="enquiry" onSubmit={submit} aria-label="Send an enquiry">
      <label>Your name<input name="name" type="text" autoComplete="name" required /></label>
      <label>Your email<input name="email" type="email" autoComplete="email" spellCheck={false} required /></label>
      <label className="wide">Your message<textarea name="message" rows={3} required /></label>
      <button className="btn" type="submit">Send on WhatsApp</button>
      <p className="hint">Opens WhatsApp with your message ready to send.</p>
    </form>
  );
}
