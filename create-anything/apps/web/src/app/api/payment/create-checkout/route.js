import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { bookingId, amount, currency = "usd" } = body;

    if (!bookingId || !amount) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // In production, you would create an actual Stripe checkout session
    // For now, returning a mock session
    const session_id = `cs_test_${Date.now()}`;

    return Response.json({
      clientSecret: session_id,
      sessionId: session_id,
      amount,
      currency,
      bookingId,
    });
  } catch (error) {
    console.error("POST /api/payment/create-checkout error", error);
    return Response.json(
      { error: "Failed to create payment session" },
      { status: 500 },
    );
  }
}
