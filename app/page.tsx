import Link from "next/link";
import SignalWave from "@/components/SignalWave";

const Mark = ({ ok }: { ok: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
    {ok ? <path d="M4 12l5 5L20 6" /> : <path d="M5 5l14 14M19 5L5 19" />}
  </svg>
);

const marquee = ["INCIDENT LOG", "EVIDENCE VAULT", "SHA-256 FINGERPRINTS", "X LAYER", "CASE REPORTS", "PUBLIC VERIFY"];
const problems = ["Screenshots buried in your gallery", "Speed tests with no date or context", "Complaint numbers lost in chat threads", "Rebuilding the story from memory"];
const solutions = ["One dated record for each incident", "Every file fingerprinted with SHA-256", "Cases that group incidents and replies", "A report you can print to PDF"];
const features = [
  ["Incident recording", "Category, duration, device, connection and a unique reference for each event."],
  ["Evidence vault", "File name, size, type, upload time and hash for every item you add."],
  ["Service measurements", "Latency, jitter and download from your browser. Upload and packet loss by manual entry."],
  ["Complaint cases", "Status, provider reference, linked incidents and an activity log."],
  ["Tamper-evident records", "Change one byte of a file and its fingerprint no longer matches."],
  ["Public verification", "A page that shows only the fingerprint and chain details. Anyone can use it."],
];
const steps = [
  ["Record", "Log what happened, when, and on which service. Run a browser test if you want one attached."],
  ["Fingerprint", "Files are hashed on your device. Only the fingerprint can be placed on X Layer."],
  ["Share and verify", "Print a case report to PDF. Anyone can check a file against its fingerprint."],
];
const limits = [
  ["It does not prove fault", "Browser tests measure the path between your device and this site. Treat them as supporting evidence."],
  ["It does not file complaints", "SignalCase builds the evidence package. You send it to your provider or regulator yourself."],
  ["It does not store your files yet", "This build keeps hashes and details in your browser. Keep your original files."],
];

export default function Landing() {
  return (
    <div className="land">
      <header className="topbar">
        <div className="wrap bar2">
          <Link href="/" className="logo">
            <span className="sq"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></svg></span>
            SignalCase
          </Link>
          <nav className="links" aria-label="Sections">
            <a href="#how">How it works</a><a href="#who">Who it is for</a><a href="#limits">Limits</a>
          </nav>
          <Link className="btn" href="/app">Open app</Link>
        </div>
      </header>

      <section className="dots">
        <div className="wrap hero">
          <div>
            <span className="pill">Evidence tools for network problems</span>
            <h1>Your network failed. Your <span className="outline">evidence</span> shouldn’t.</h1>
            <p>Record service disruptions, organize evidence and build verifiable complaint records in one place.</p>
            <div className="row">
              <Link className="btn lg" href="/app">Start documenting</Link>
              <a className="btn alt lg" href="#how">See how it works</a>
            </div>
          </div>
          <div className="mock" aria-label="Preview of the SignalCase workspace">
            <div className="bar"><i style={{ background: "#ff5f57" }} /><i style={{ background: "#febc2e" }} /><i style={{ background: "#28c840" }} /></div>
            <div className="body">
              <div className="tiles">
                {["Incidents", "Evidence", "On chain"].map((t) => <div className="tile" key={t}><b>0</b><span>{t}</span></div>)}
              </div>
              <SignalWave />
            </div>
          </div>
        </div>
      </section>

      <div className="marq" aria-hidden="true">
        <div>{[...marquee, ...marquee].map((m, i) => <span key={i}>{m}</span>)}</div>
      </div>

      <section className="sec white">
        <div className="wrap">
          <h2>Scattered proof is hard to use.</h2>
          <p className="sub">When a problem repeats, you need dates, files and reference numbers in one place.</p>
          <div className="pv">
            <div className="card prob"><h3>Without a record</h3>
              <ul className="ic">{problems.map((p) => <li key={p}><Mark ok={false} />{p}</li>)}</ul></div>
            <div className="card sol"><h3>With SignalCase</h3>
              <ul className="ic">{solutions.map((p) => <li key={p}><Mark ok />{p}</li>)}</ul></div>
          </div>
        </div>
      </section>

      <section className="sec dots by">
        <div className="wrap">
          <h2>What it does</h2>
          <div className="fg">
            {features.map(([t, p], i) => (
              <div className="card" key={t}><div className="ibox">0{i + 1}</div><h3>{t}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec dark" id="how">
        <div className="wrap">
          <h2>Three steps. No guesswork.</h2>
          <div className="steps">
            {steps.map(([t, p], i) => (
              <div className="st" key={t}><div className="circ">{i + 1}</div><h3>{t}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec white" id="who">
        <div className="wrap">
          <h2>Who it is for</h2>
          <div className="bento">
            <div className="bn a"><span className="pill">Mobile data users</span><h3>Drops and slow spells</h3><p>Log each interruption as it happens, with the time and your device.</p></div>
            <div className="bn b"><span className="pill">Home broadband users</span><h3>Repeated outages</h3><p>Group incidents into one case so a pattern is visible to your provider.</p></div>
            <div className="bn c"><span className="pill">Small businesses</span><h3>Downtime that costs you</h3><p>Keep dated records and files together when you escalate a complaint.</p></div>
          </div>
        </div>
      </section>

      <section className="sec sagebg by" id="limits">
        <div className="wrap">
          <h2>What it does not do</h2>
          <div className="lim">
            {limits.map(([t, p]) => <div className="card" key={t}><h3>{t}</h3><p>{p}</p></div>)}
          </div>
        </div>
      </section>

      <section className="sec dots cta">
        <div className="wrap">
          <h2>Start your first record.</h2>
          <Link className="btn lg" href="/app">Start documenting</Link>
        </div>
      </section>

      <footer className="foot">
        <div className="wrap">
          <div className="fgrid">
            <div><h4>SignalCase</h4><p>Evidence records for network service problems.</p></div>
            <div><h4>Product</h4><Link href="/app">Open app</Link><Link href="/verify/check">Verify a record</Link></div>
            <div><h4>Learn</h4><a href="#how">How it works</a><a href="#limits">Limits</a></div>
            <div><h4>Network</h4><p>X Layer testnet</p></div>
          </div>
          <div className="fine">SignalCase is not a telecom provider, regulator or compensation service.</div>
        </div>
      </footer>
    </div>
  );
}
