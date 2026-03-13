"use client";

import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);


  const send = async () => {
    try {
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


      return data;

    } catch (err) {
      console.error("MongoDB request failed:", err);
      return { error: err.message };
    }
  }
  return (
    <div className="h-screen flex justify-center items-center">
      <div className="p-10 border-2 w-[50%] h-[40%]">
        <h1 className="text-2xl mb-5">AI MongoDB Editor</h1>

        <input
          className="border p-2 w-full"
          placeholder="Add user Alex with email alex@mail.com"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <button
          onClick={send}
          className="bg-blue-500 text-white p-2 mt-3"
        >
          Execute
        </button>

        {result && (
          <pre className="mt-5  p-3">
            {
              result.query
            }
          </pre>
        )}
      </div>
    </div>
  );
}