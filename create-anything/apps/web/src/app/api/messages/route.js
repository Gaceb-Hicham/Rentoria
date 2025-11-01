import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const recipientId = searchParams.get("recipientId");

    if (!recipientId) {
      return Response.json({ error: "Missing recipientId" }, { status: 400 });
    }

    const messages = await sql(
      `SELECT m.*, u.name, u.image FROM messages m
       JOIN auth_users u ON m.sender_id = u.id
       WHERE (m.sender_id = $1 AND m.recipient_id = $2) OR (m.sender_id = $2 AND m.recipient_id = $1)
       ORDER BY m.created_at ASC`,
      [session.user.id, parseInt(recipientId)],
    );

    // Mark messages as read
    await sql(
      `UPDATE messages SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE recipient_id = $1 AND sender_id = $2 AND is_read = false`,
      [session.user.id, parseInt(recipientId)],
    );

    return Response.json({ messages });
  } catch (error) {
    console.error("GET /api/messages error", error);
    return Response.json(
      { error: "Failed to fetch messages" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { recipientId, messageText, listingId } = body;

    if (!recipientId || !messageText) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const result = await sql(
      `INSERT INTO messages (sender_id, recipient_id, message_text, listing_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [session.user.id, parseInt(recipientId), messageText, listingId || null],
    );

    return Response.json({ message: result[0] });
  } catch (error) {
    console.error("POST /api/messages error", error);
    return Response.json({ error: "Failed to send message" }, { status: 500 });
  }
}
