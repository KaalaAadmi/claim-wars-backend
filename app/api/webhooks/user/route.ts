// filepath: /Users/arnavbhattacharya/Documents/CODES/claimwars-backend/app/api/webhooks/user/route.ts
import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import connectMongoDB from "@/app/lib/mongoDbConnect";
import User from "@/app/lib/models/User";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error(
      "Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local"
    );
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = await headerPayload.get("svix-id");
  const svix_timestamp = await headerPayload.get("svix-timestamp");
  const svix_signature = await headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Error occured -- no svix headers", {
      status: 400,
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error occured", {
      status: 400,
    });
  }

  const eventType = evt.type;

  // Handle the user.created event
  if (eventType === "user.created") {
    const { id, email_addresses, first_name, last_name } = evt.data;

    if (!id || !email_addresses) {
      return new NextResponse("Error: Missing user data", { status: 400 });
    }

    try {
      await connectMongoDB();

      await User.create({
        clerkId: id,
        email: email_addresses[0].email_address,
        name: `${first_name || ""} ${last_name || ""}`.trim(),
        // Timezone defaults to 'UTC' as per the schema
      });

      return new NextResponse("User created in DB.", { status: 201 });
    } catch (error) {
      console.error("Error creating user in database:", error);
      return new NextResponse("Database error.", { status: 500 });
    }
  }

  return new NextResponse("Webhook received.", { status: 200 });
}
