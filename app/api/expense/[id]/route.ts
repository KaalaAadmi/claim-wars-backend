import Claim from "@/app/lib/models/Claims";
import connectMongoDB from "@/app/lib/mongoDbConnect";
import cloudinary from "@/lib/cloudinary";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await connectMongoDB();
    const expense = await Claim.findById(id).lean();

    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    return NextResponse.json(expense);
  } catch (err) {
    console.error("Error fetching expense:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};

export const DELETE = async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await connectMongoDB();

    // 1. Find the expense document
    const expense = await Claim.findById(id).lean();
    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    // 2. If a receipt exists, delete it from Cloudinary
    if (expense.receiptUrl) {
      try {
        // console.log("Found receiptUrl:", expense.receiptUrl); // DEBUG

        // 3. Extract public ID from URL (Revised Logic)
        const uploadIndex = expense.receiptUrl.indexOf("/upload/");
        if (uploadIndex !== -1) {
          const pathWithVersion = expense.receiptUrl.substring(
            uploadIndex + "/upload/".length
          );
          // Remove version component if it exists (e.g., /v1234567890/)
          const publicIdWithExtension = pathWithVersion.replace(/v\d+\//, "");
          const publicId = publicIdWithExtension.substring(
            0,
            publicIdWithExtension.lastIndexOf(".")
          );
          //   console.log("Extracted publicId:", publicId); // DEBUG

          if (publicId) {
            // Determine resource_type based on file extension
            const fileExtension = publicIdWithExtension.substring(
              publicIdWithExtension.lastIndexOf(".") + 1
            );
            let resourceType = "image";
            if (fileExtension.toLowerCase() === "pdf") {
              resourceType = "raw";
            }
            // console.log("Determined resourceType:", resourceType); // DEBUG

            // 4. Delete from Cloudinary
            const deletionResult = await cloudinary.uploader.destroy(publicId, {
              resource_type: resourceType as "image" | "raw" | "video",
            });
            console.log("Cloudinary deletion result:", deletionResult); // DEBUG
          }
        }
      } catch (cloudinaryError) {
        console.error("Cloudinary deletion failed:", cloudinaryError);
        // Decide if you want to stop or continue if Cloudinary deletion fails.
        // Here, we log the error but proceed to delete from the database.
      }
    }

    // 5. Delete from Database
    await Claim.findByIdAndDelete(id);

    // 6. Send Response
    return NextResponse.json(
      { message: "Expense deleted successfully" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error deleting expense:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};
