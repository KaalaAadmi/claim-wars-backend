// filepath: /Users/arnavbhattacharya/Documents/CODES/claimwars-backend/app/api/cron/send-monthly-reports/route.ts
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import Claim from "@/app/lib/models/Claims";
import { generateMonthlyReport } from "@/lib/excelService";
import { sendEmail } from "@/lib/emailService";
import { DateTime } from "luxon";

// This is the main cron job handler.
// It should be triggered by an external service (e.g., Vercel Cron Jobs, GitHub Actions).
export const GET = async () => {
  try {
    // Fetch all users from Clerk
    const client = await clerkClient();
    const { data: users } = await client.users.getUserList({ limit: 500 }); // Adjust limit as needed

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    for (const user of users) {
      // Assumes timezone is stored in publicMetadata. Defaults to UTC.
      const userTimezone = (user.publicMetadata?.timezone as string) || "UTC";
      const now = DateTime.now().setZone(userTimezone);
      const isLastDayOfMonth = now.endOf("day").day === now.endOf("month").day;

      // For testing, you can bypass the date check:
      // const isLastDayOfMonth = true;

      if (isLastDayOfMonth && user.emailAddresses.length > 0) {
        const startOfMonth = now.startOf("month").toJSDate();
        const endOfMonth = now.endOf("month").toJSDate();

        const expenses = await Claim.find({
          userId: user.id, // Use Clerk user ID
          date: { $gte: startOfMonth, $lte: endOfMonth },
        }).lean();

        if (expenses.length > 0) {
          const monthName = monthNames[now.month - 1];
          const year = now.year;
          const userName = `${user.firstName || ""} ${
            user.lastName || ""
          }`.trim();

          const reportBuffer = await generateMonthlyReport(
            { ...user, name: userName }, // Pass a name field for the service
            expenses,
            monthName,
            year
          );

          await sendEmail({
            to: user.emailAddresses[0].emailAddress,
            subject: `Your Monthly Expense Report for ${monthName} ${year}`,
            text: `Hi ${userName},\n\nPlease find your expense report for ${monthName} ${year} attached.\n\nBest,\nClaimWars Team`,
            html: `<p>Hi ${userName},</p><p>Please find your expense report for ${monthName} ${year} attached.</p><p>Best,<br/>ClaimWars Team</p>`,
            attachments: [
              {
                filename: `Expense_Report_${monthName}_${year}.xlsx`,
                content: reportBuffer,
                contentType:
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              },
            ],
          });
        }
      }
    }

    return NextResponse.json({
      message: "Cron job executed successfully.",
    });
  } catch (error) {
    console.error("Cron job failed:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};
