"use client";

import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const[spin,setspin] = useState(false);


  const send = async () => {
    try {
      setspin(true)
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ request: text }),
      });

      const aiData = await res.json();
      setResult(aiData);

      // Execute Mongo query returned by AI
      if (aiData.query) {
        const mongoResult = await postMongoQuery(aiData.query);
        console.log("Final Mongo result:", mongoResult);
      }

    } catch (err) {
      console.error("Send failed:", err);
      setspin(false)
    }
  };


  async function postMongoQuery(query) {
    try {
      console.log("Posting MongoDB query:", query);

      const res = await fetch("/api/post", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();
      setspin(false);

      return data;

    } catch (err) {
      console.error("MongoDB request failed:", err);
      setspin(false);
      return { error: err.message };
    }
  }
  return (
    <div className="h-screen flex justify-center items-center">
      <div className="p-10 border-2 w-[50%] rounded-2xl border-gray-400">
        <h1 className="text-2xl mb-5">AI MongoDB Editor</h1>

        <input
          className="border p-2 w-full rounded-md"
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
          className={`flex bg-blue-500 items-center gap-2 text-white p-2 mt-3 rounded-md  hover:bg-blue-600 duration-200 ${spin ? 'opacity-50 cursor-not-allowed disabled' : 'cursor-pointer'}`}
        >
          {spin && (
            <div class="w-4 h-4 border-4 border-gray-300 border-t-transparent rounded-full animate-spin"></div>

          )}
            
          {spin ? "Processing..." : "Execute"}
        </button>
      </div>
    </div>
  );
}