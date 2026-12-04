import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, CheckCircle2, CircleHelp, CloudUpload,
  Factory, FileImage, History, RefreshCw, ShieldCheck, XCircle
} from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const STORAGE_KEY = "industrial-quality-inspection-history-v1";

function readHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}

function MetricCard({ label, value, detail, tone, icon: Icon }) {
  return (
    <section className={`metric-card ${tone}`}>
      <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={20} /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-detail">{detail}</div>
    </section>
  );
}

export default function App() {
  const [history, setHistory] = useState(readHistory);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [threshold, setThreshold] = useState(75);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); }, [history]);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const counts = useMemo(() => {
    const good = history.filter(x => x.decision === "GOOD").length;
    const defective = history.filter(x => x.decision === "DEFECTIVE").length;
    const unknown = history.filter(x => x.decision === "UNKNOWN").length;
    const total = history.length;
    return { good, defective, unknown, total, yield: total ? good / total * 100 : 0 };
  }, [history]);

  function chooseFile(nextFile) {
    setError(""); setResult(null);
    if (!nextFile) { setFile(null); return; }
    if (!nextFile.type.startsWith("image/")) { setError("Please select an image."); return; }
    if (nextFile.size > MAX_FILE_SIZE) { setError("Choose an image smaller than 4 MB."); return; }
    setFile(nextFile);
  }

  async function inspectProduct() {
    if (!file) { setError("Choose a product image first."); return; }
    setBusy(true); setError(""); setResult(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("threshold", String(threshold / 100));
      const response = await fetch(`${API_URL}/inspect`, { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Inspection request failed.");

      const record = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        time: new Date().toLocaleString(),
        filename: data.filename,
        predictedClass: data.predicted_class,
        decision: data.decision,
        confidence: data.confidence_percent
      };
      setResult(data);
      setHistory(previous => [record, ...previous].slice(0, 500));
    } catch (err) {
      setError(`${err.message} Check that the API is running and VITE_API_URL is correct.`);
    } finally { setBusy(false); }
  }

  function resetHistory() {
    if (window.confirm("Clear all counts and inspection history in this browser?")) {
      setHistory([]); setResult(null);
    }
  }

  const decisionClass = result?.decision?.toLowerCase();

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark"><Factory size={25} /></div>
        <div>
          <div className="eyebrow">SMART MANUFACTURING · QUALITY CONTROL</div>
          <h1>Industrial Quality Inspection</h1>
          <p className="subtitle">Self-Learning Machine Learning System</p>
        </div>
        <div className="system-status"><span className="status-dot" /> Inspection system</div>
      </header>

      <section className="section-heading">
        <div><div className="eyebrow">OVERVIEW</div><h2>Inspection overview</h2><p>Monitor accepted, defective and unidentified products.</p></div>
        <div className="yield-pill"><Activity size={17} /> Good yield: {counts.yield.toFixed(1)}%</div>
      </section>

      <section className="metrics-grid">
        <MetricCard label="GOOD PRODUCTS" value={counts.good} detail="Accepted products" tone="green" icon={CheckCircle2} />
        <MetricCard label="DEFECTIVE PRODUCTS" value={counts.defective} detail="Quality defects found" tone="red" icon={XCircle} />
        <MetricCard label="UNKNOWN / REJECTED" value={counts.unknown} detail="Needs manual review" tone="amber" icon={CircleHelp} />
        <MetricCard label="TOTAL INSPECTED" value={counts.total} detail="Recorded in this browser" tone="blue" icon={ShieldCheck} />
      </section>

      <section className="content-grid">
        <div className="panel upload-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">IMAGE ANALYSIS</div><h2>Inspect a product</h2><p>Upload a bottle image to run the trained TensorFlow model.</p></div>
            <div className="panel-icon"><FileImage size={22} /></div>
          </div>

          <label className="dropzone">
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => chooseFile(e.target.files?.[0])} />
            {preview ? <img className="preview-image" src={preview} alt="Selected product" /> :
              <div className="drop-content"><div className="upload-icon"><CloudUpload size={30} /></div><strong>Choose a product image</strong><span>JPG, PNG or WEBP · Maximum 4 MB</span></div>}
          </label>
          {file && <div className="file-name"><FileImage size={16} /> {file.name}</div>}

          <div className="threshold-row">
            <div><label htmlFor="threshold">Minimum confidence threshold</label><p>Below this value, the result is UNKNOWN / REJECTED.</p></div>
            <strong>{threshold}%</strong>
          </div>
          <input id="threshold" className="threshold-slider" type="range" min="50" max="99" value={threshold} onChange={e => setThreshold(Number(e.target.value))} />

          <button className="primary-button" onClick={inspectProduct} disabled={!file || busy}>
            {busy ? <><RefreshCw className="spin" size={18} /> Inspecting...</> : <><Activity size={18} /> Inspect product</>}
          </button>

          {error && <div className="message error-message"><AlertTriangle size={18} /> {error}</div>}

          {result && (
            <div className={`result-card ${decisionClass}`}>
              <div className="result-heading">
                {result.decision === "GOOD" ? <CheckCircle2 /> : result.decision === "DEFECTIVE" ? <XCircle /> : <AlertTriangle />}
                <div><span className="eyebrow">INSPECTION DECISION</span><h3>{result.decision === "GOOD" ? "GOOD · ACCEPT" : result.decision === "DEFECTIVE" ? "DEFECTIVE · REJECT" : "UNKNOWN · REJECT"}</h3></div>
              </div>
              <div className="result-stats">
                <div><span>Predicted class</span><strong>{result.predicted_class}</strong></div>
                <div><span>Confidence</span><strong>{result.confidence_percent}%</strong></div>
                <div><span>Action</span><strong>{result.action}</strong></div>
              </div>
              <div className="probability-list"><strong>Class probabilities</strong>
                {Object.entries(result.probabilities).map(([name, value]) => (
                  <div className="probability-row" key={name}><span>{name}</span><div className="probability-track"><div style={{ width: `${value * 100}%` }} /></div><b>{(value * 100).toFixed(1)}%</b></div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="panel info-panel">
          <div className="eyebrow">DECISION RULES</div><h2>Quality classification</h2>
          <div className="rule-item good-rule"><CheckCircle2 /><div><strong>GOOD</strong><p>Recognized good bottle above the confidence threshold.</p></div><span>ACCEPT</span></div>
          <div className="rule-item bad-rule"><XCircle /><div><strong>DEFECTIVE</strong><p>Recognized defective bottle above the confidence threshold.</p></div><span>REJECT</span></div>
          <div className="rule-item unknown-rule"><CircleHelp /><div><strong>UNKNOWN</strong><p>Unknown class or prediction below the threshold.</p></div><span>REJECT</span></div>
          <div className="notice"><AlertTriangle size={18} /><p>Unknown rejection depends on representative Unknown training images. Confidence alone cannot guarantee detection of every unfamiliar object.</p></div>
        </aside>
      </section>

      <section className="panel history-panel">
        <div className="history-heading">
          <div><div className="eyebrow">AUDIT TRAIL</div><h2><History size={21} /> Recent inspection decisions</h2><p>History is saved in this browser on this device.</p></div>
          <button className="secondary-button" onClick={resetHistory}>Reset history</button>
        </div>
        {history.length === 0 ? <div className="empty-state">No products inspected yet. Upload an image to begin.</div> :
          <div className="table-wrap"><table>
            <thead><tr><th>Time</th><th>Product</th><th>Prediction</th><th>Decision</th><th>Confidence</th></tr></thead>
            <tbody>{history.slice(0, 30).map(item => (
              <tr key={item.id}><td>{item.time}</td><td className="filename">{item.filename}</td><td>{item.predictedClass}</td><td><span className={`decision-badge ${item.decision.toLowerCase()}`}>{item.decision}</span></td><td>{item.confidence}%</td></tr>
            ))}</tbody>
          </table></div>}
      </section>
      <footer>Industrial Quality Inspection · React + FastAPI + TensorFlow</footer>
    </main>
  );
}
