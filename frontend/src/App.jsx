import React, { useMemo, useState } from "react";
import { classifyImage } from "./api";

const CATEGORIES = [
  { key: "vegetables", label: "🥦 Vegetables" },
  { key: "chess", label: "♟️ Chess" },
  { key: "weather", label: "⛅ Weather" },
  {key: "fruits", label: "🍎 Fruits"},
  {key: "food", label: "🍔 Food"},
  {key:"coins", label: "🪙 Coins"},
  {key:"vehicles", label: "🚗 Vehicles"},
  {key:"furniture", label: "🛋️ Furniture"},
  {key:"signs", label: "🚸 Signs & Symbols"}  ,
  {key:"object_color",label:"Object & color"},
  {key: "sports",label: "🏀 Detect sport"},
  {key: "cricket_shot", label:"Cricket shot"},
  {key:"degradableornot", label:"Degradable or not"},
  {key:"eatableornot",label:"Eatable or not"},
  {key:"emoji",label: "Emoji detection"},
  {key:"fridge_items",label:"Fridge items"},
  {key:"handgestures",label:"Hand gesture"},
  {key:"trafficsign", label:"Traffic Sign"},
  {key:"dogbreed",label:"Dog breed"},
  {key:"face_recognition",label:"Face recognition"}
];

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium bg-white/60">
      {children}
    </span>
  );
}

export default function App() {
  const [category, setCategory] = useState("vegetables");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const accept = useMemo(() => "image/*", []);

  const onPick = (f) => {
    setError("");
    setResult(null);
    setFile(f || null);
    setPreviewUrl(f ? URL.createObjectURL(f) : "");
  };

  const onAnalyze = async () => {
    setError("");
    setResult(null);

    if (!file) {
      setError("Please upload an image first.");
      return;
    }

    setLoading(true);
    try {
      const data = await classifyImage({ file, category });
      console.log("data",data)
      setResult(data);
    } catch (e) {
      setError(e.message || "Failed to Detect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-emerald-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-8 flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Image Detection with qwen
          </h1>
          <p className="text-slate-600">
            Upload an image → choose a domain → get a focused detection.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-white/70 p-5 shadow-sm backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">1) Upload & Select</h2>
            <p className="mt-1 text-sm text-slate-600">
              Pick a category so the model focuses its detection.
            </p>

            <div className="mt-4">
              <label className="text-sm font-medium text-slate-800">Category</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setResult(null);
                  setError("");
                }}
                className="mt-2 w-full rounded-xl border bg-white px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-200"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-slate-800">Image</label>

              <div className="mt-2 flex items-center gap-3">
                <label className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800">
                  Upload Image
                  <input
                    type="file"
                    accept={accept}
                    className="hidden"
                    onChange={(e) => onPick(e.target.files?.[0])}
                  />
                </label>

                <button
                  onClick={() => onPick(null)}
                  className="rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear
                </button>

                <button
                  disabled={loading}
                  onClick={onAnalyze}
                  className="ml-auto rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                >
                  {loading ? "Analyzing..." : "Analyze"}
                </button>
              </div>

              <div className="mt-3 text-xs text-slate-500">
                {file ? (
                  <span>
                    Selected: <span className="font-medium text-slate-700">{file.name}</span>
                  </span>
                ) : (
                  <span>No file selected</span>
                )}
              </div>

              {previewUrl && (
                <div className="mt-4 overflow-hidden rounded-2xl border bg-white">
                  <img
                    src={previewUrl}
                    alt="preview"
                    className="h-72 w-full object-contain bg-slate-50"
                  />
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          <div className="rounded-2xl border bg-white/70 p-5 shadow-sm backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">2) Detection Result</h2>
            <p className="mt-1 text-sm text-slate-600">
              The API returns JSON
            </p>

            {!result && !loading && (
              <div className="mt-6 rounded-2xl border bg-white p-6 text-slate-500">
                Upload an image and click <span className="font-semibold">Analyze</span>.
              </div>
            )}

            {loading && (
              <div className="mt-6 rounded-2xl border bg-white p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                  <div className="h-24 w-full rounded bg-slate-200" />
                </div>
              </div>
            )}

            {result && (
              <div className="mt-6 space-y-4">
                {/* <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border bg-white p-4">
                    <div className="text-xs font-medium text-slate-500">Category</div>
                    <div className="mt-1 text-base font-semibold text-slate-900">
                      {result.category}
                    </div>
                  </div>
                  <div className="rounded-2xl border bg-white p-4">
                    <div className="text-xs font-medium text-slate-500">Confidence</div>
                    <div className="mt-1 text-base font-semibold text-slate-900">
                      {typeof result.confidence === "number"
                        ? `${Math.round(result.confidence * 100)}%`
                        : "—"}
                    </div>
                  </div>
                </div> */}

                {/* <div className="rounded-2xl border bg-white p-4">
                  <div className="text-xs font-medium text-slate-500">Label</div>
                  <div className="mt-1 text-xl font-bold text-slate-900">{result.label}</div>
                  <div className="mt-2 text-sm text-slate-700">{result.description}</div>
                </div>

                <div className="rounded-2xl border bg-white p-4">
                  <div className="text-xs font-medium text-slate-500">Top 3 guesses</div>
                  <div className="mt-3 space-y-2">
                    {(result.top3 || []).length === 0 && (
                      <div className="text-sm text-slate-500">No top-3 provided.</div>
                    )}
                    {(result.top3 || []).map((x, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border bg-slate-50 px-3 py-2"
                      >
                        <div className="font-semibold text-slate-800">{x.label}</div>
                        <div className="text-sm text-slate-600">
                          {typeof x.confidence === "number"
                            ? `${Math.round(x.confidence * 100)}%`
                            : "—"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div> */}

                <details className="rounded-2xl border bg-white p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-800">
                    Raw JSON
                  </summary>
                  <pre className="mt-3 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
{JSON.stringify(result, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </div>
        </div>

        <footer className="mt-10 text-center text-xs text-slate-500">
          Teleparadigm Networks | Powered by qwen3-vl:8b | <a href="https://ollama.com" className="underline">Ollama</a>
        </footer>
      </div>
    </div>
  );
}
