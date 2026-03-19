"use client";

import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [spin, setspin] = useState(false);

  const send = async () => {
    try {
      setspin(true);

      const res = await fetch("/api/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ request: text }),
      });

      const aiData = await res.json();

      // store AI response first
      setResult(aiData);

      // if query exists → call Mongo
      if (aiData.query) {
        const mongoResult = await postMongoQuery(aiData.query);

        setResult((prev) => ({
          ...prev,
          mongoResult,
        }));
      }
    } catch (err) {
      console.error("Send failed:", err);
    } finally {
      setspin(false);
    }
  };

  async function postMongoQuery(query) {
    try {
      const res = await fetch("/api/post", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();
      console.log("MongoDB response:", data);

      return data;
    } catch (err) {
      console.error("MongoDB request failed:", err);
      return { error: err.message };
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-900 to-black flex justify-center items-center px-4">
      
      <div className="w-full max-w-2xl p-8 rounded-2xl border border-zinc-700 bg-zinc-900/70 backdrop-blur shadow-xl">

        <h1 className="text-2xl font-semibold text-zinc-100 mb-6">
          AI MongoDB Editor
        </h1>

        {/* Input */}
        <div className="flex gap-2 mb-5">
          <input
            className="flex-1 px-4 py-3 rounded-lg bg-zinc-950 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Add user Alex with email alex@mail.com"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button
            onClick={() => {
              if (text.trim() !== "") {
                send();
              }
            }}
            disabled={spin}
            className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition 
            ${
              spin
                ? "bg-blue-500/60 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-blue-500/20"
            } text-white`}
          >
            {spin && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            )}
            {spin ? "Processing" : "Execute"}
          </button>
        </div>

        {/* Mongo Query Box */}
        {result?.query && (
          <div className="mt-4 bg-zinc-950 border border-zinc-800 rounded-lg p-4">
            <p className="text-sm text-zinc-400 mb-2">MongoDB Query</p>

            <pre className="text-sm text-blue-400 font-mono whitespace-pre-wrap break-words">
              {result.query}
            </pre>
          </div>
        )}

        {(result?.operation === "find" ||
          result?.query?.toLowerCase().includes("find")) &&
          result?.mongoResult?.result && (
            <div className="mt-4 bg-zinc-950 border border-zinc-800 rounded-lg p-4">
              
              <p className="text-sm text-zinc-400 mb-3">Query Result: Found {result.mongoResult.result.length} {result.mongoResult.result.length === 1 ? "match" : "matches"}</p>

              {result.mongoResult.result.length === 0 ? (
                <p className="text-zinc-500 text-sm">No documents found</p>
              ) : (
                <div className="space-y-2">
                  {result.mongoResult.result.map((doc, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-md bg-zinc-900 border border-zinc-800 text-sm text-zinc-300"
                    >
                      <pre className="whitespace-pre-wrap break-words">
                        {JSON.stringify(doc, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

      </div>
    </div>
  );
}