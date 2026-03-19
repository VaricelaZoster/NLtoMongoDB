import clientPromise from "@/lib/mongo";

export async function POST(req) {
  try {
    const body = await req.json();
    const query = JSON.parse(body.query);

    const client = await clientPromise;

    const db = client.db(query.db);
    const collection = db.collection(query.collection);

    let result;

    switch (query.operation) {

      case "insertOne":
        result = await collection.insertOne(query.data);
        break;

      case "find":
        result = await collection.find(query.data).toArray();
        console.log("Find result:", result);
        break;

      case "updateOne":
        result = await collection.updateOne(
          query.filter,
          { $set: query.data }
        );
        break;

      case "deleteOne":
        result = await collection.deleteOne(query.data);
        break;

      default:
        return Response.json(
          { error: "Invalid operation" },
          { status: 400 }
        );
    }

    return Response.json({ result });

  } catch (error) {
    console.error("Error:", error);
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}