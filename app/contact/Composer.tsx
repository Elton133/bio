"use client";
import { useState } from "react";

const TOPICS = ["An engineering role", "A build or collaboration", "Feedback on an idea", "Beagine", "Something else"];

// Composes an email in the visitor's own mail app. Nothing is sent to or stored on a server.
export function Composer({ email }: { email: string }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const subject = `${topic}${name ? ` · from ${name}` : ""}`;
  const body = `${message}${name ? `\n\n${name}` : ""}`;
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked; the address is visible anyway */ }
  };

  return <div className="composer">
    <div className="composer-field">
      <span className="mono">01 / WHAT IT&apos;S ABOUT</span>
      <div className="composer-topics" role="radiogroup" aria-label="Topic">{TOPICS.map(t => <button key={t} role="radio" aria-checked={topic === t} className={topic === t ? "on" : ""} onClick={() => setTopic(t)}>{t}</button>)}</div>
    </div>
    <label className="composer-field"><span className="mono">02 / YOUR NAME</span><input value={name} onChange={e => setName(e.target.value)} placeholder="Ama Mensah" autoComplete="name" /></label>
    <label className="composer-field"><span className="mono">03 / THE PROBLEM</span><textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} placeholder="What are you building, and where could I help?" /></label>
    <div className="composer-preview mono" aria-live="polite"><span>SUBJECT</span>{subject}</div>
    <div className="composer-actions">
      <a className="btn btn--solid" href={href}>OPEN IN MY EMAIL APP ↗</a>
      <button className="btn" onClick={copy}>{copied ? "COPIED ✓" : "COPY EMAIL ADDRESS"}</button>
    </div>
    <p className="composer-note mono">THIS WRITES THE EMAIL FOR YOU. NOTHING IS SENT FROM OR SAVED ON THIS SITE.</p>
  </div>;
}
