import Link from "next/link";
import SignalWave from "@/components/SignalWave";

const faq = [
  ["Does SignalCase prove my provider is at fault?", "No. It keeps your records organized and tamper-evident. Browser tests measure the path between your device and this site, so treat them as supporting evidence only."],
  ["Does SignalCase file complaints for me?", "No. It builds the evidence package. You send it to your provider or regulator yourself."],
  ["What goes on the blockchain?", "Only a SHA-256 fingerprint of each file and its record ID. Your files and personal details stay off chain."],
  ["Can I take a record back?", "You can withdraw it. The original fingerprint stays on chain, because chains cannot erase history, but the record shows as withdrawn."],
];

export default function Landing() {
  return (
    <>
      <div className="wrap">
        <nav className="nav">
          <Link className="brand" href="/">SignalCase</Link>
          <div className="row" style={{ margin: 0 }}>
            <Link className="btn alt sm" href="/verify/check">Verify a record</Link>
            <Link className="btn sm" href="/app">Open app</Link>
          </div>
        </nav>

        <header className="hero">
          <div>
            <h1>Your network failed. Your evidence shouldn’t.</h1>
            <p>Take control of your network experience. Record service disruptions, organize evidence and create verifiable complaint records in one place.</p>
            <div className="row">
              <Link className="btn" href="/app">Start documenting</Link>
              <a className="btn alt" href="#how">Explore how it works</a>
            </div>
          </div>
          <SignalWave />
        </header>

        <section className="block">
          <h2>Evidence scattered across your phone is hard to use.</h2>
          <p className="lead">Screenshots, speed tests, messages and complaint numbers end up in different places. When you escalate a repeated problem, you have to rebuild the story from memory. SignalCase keeps each incident, file and reply in one dated record.</p>
        </section>

        <section className="block" id="how">
          <h2>Record, organize, verify, share.</h2>
          <div className="steps">
            <div className="step"><b>Record</b><span>Log what happened, when, and on which service. Run a browser test if you want one attached.</span></div>
            <div className="step"><b>Organize</b><span>Attach screenshots and documents. Group incidents into a complaint case.</span></div>
            <div className="step"><b>Verify</b><span>Each file gets a SHA-256 fingerprint. Optionally register it on X Layer testnet.</span></div>
            <div className="step"><b>Share</b><span>Print a case report to PDF. Anyone can check a file against its fingerprint.</span></div>
          </div>
        </section>

        <section className="block">
          <h2>What it does</h2>
          <div className="grid">
            {[["Incident recording", "Categories, duration, device, connection and a unique reference for each."],["Evidence vault", "File name, size, type, upload time and hash for every item."],["Service measurements", "Latency, jitter and download from your browser. Upload and packet loss by manual entry."],["Complaint cases", "Status, provider reference, linked incidents and an activity log."],["Tamper-evident records", "Change one byte of a file and its hash no longer matches."],["Public verification", "A page that reveals only the fingerprint and chain details."]].map(([t, p]) => <div className="card" key={t}><h3>{t}</h3><p>{p}</p></div>)}
          </div>
        </section>

        <section className="block">
          <h2>Privacy by default.</h2>
          <p className="lead">The evidence you add in this build stays in your browser. Hashing happens on your device. Nothing is shared unless you choose to register a fingerprint or print a report. SignalCase asks only for the details a complaint needs.</p>
        </section>

        <section className="block">
          <h2>How the blockchain is used.</h2>
          <p className="lead">X Layer holds a public, dated fingerprint for each record you choose to register, so anyone can check a file without seeing it. TapeOut circuits can run validation rules on X Layer. That connection is not live in this build and the app says so where it applies.</p>
        </section>

        <section className="block">
          <h2>Questions</h2>
          {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <div className="cta">
          <h2>Start your first record.</h2>
          <p style={{ color: "#B8C6DA" }}>It takes a minute, and works on a phone.</p>
          <Link className="btn" href="/app">Start documenting</Link>
        </div>

        <footer>
          <span>SignalCase is not a telecom provider, regulator or compensation service.</span>
          <span><a href="#how">How it works</a><Link href="/app">App</Link><Link href="/verify/check">Verify</Link></span>
        </footer>
      </div>
    </>
  );
}
