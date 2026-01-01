// filepath: /Users/arnavbhattacharya/Documents/CODES/claimwars-backend/lib/excelService.ts
import ExcelJS from "exceljs";
import { User } from "@clerk/nextjs/server"; // Import Clerk's User type

// Define a type for the claim data to be used in the report.
// This should match the structure of your Claim model.
type ClaimData = {
  date: Date;
  jobNo?: string;
  description: string;
  amount: number;
};

// Define a type for the user data passed to the service, extending Clerk's User
type ReportUser = Partial<User> & {
  name: string;
};

/**
 * Generates a monthly expense report as an Excel buffer.
 * @param user The user for whom the report is generated.
 * @param expenses The list of expenses for the month.
 * @param month The month of the report (e.g., "August").
 * @param year The year of the report (e.g., 2025).
 * @returns A Promise that resolves to the Excel file as a Buffer.
 */
export const generateMonthlyReport = async (
  user: ReportUser,
  expenses: ClaimData[],
  month: string,
  year: number
): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Monthly Claim");

  // --- Report Headers ---
  sheet.mergeCells("A1:D1");
  const titleCell = sheet.getCell("A1");
  titleCell.value = "AWP PTE LTD";
  titleCell.font = { name: "Arial", size: 16, bold: true };
  titleCell.alignment = { horizontal: "center" };

  sheet.mergeCells("A2:D2");
  const subtitleCell = sheet.getCell("A2");
  subtitleCell.value = "STAFF CLAIM FORM";
  subtitleCell.font = { name: "Arial", size: 14, bold: true };
  subtitleCell.alignment = { horizontal: "center" };

  // --- User and Month Information ---
  sheet.getCell("A4").value = "NAME OF STAFF";
  sheet.getCell("A4").font = { bold: true };
  sheet.getCell("B4").value = user.name;

  sheet.getCell("A5").value = "MONTHS";
  sheet.getCell("A5").font = { bold: true };
  sheet.getCell("B5").value = `${month.slice(0, 3)}-${String(year).slice(-2)}`;

  // --- Table Headers ---
  const headerRow = sheet.addRow(["DATE", "JOB NO", "DESCRIPTION", "AMOUNT"]);
  headerRow.font = { bold: true };
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE0E0E0" }, // Light grey
    };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // --- Data Rows ---
  let totalAmount = 0;
  expenses.forEach((expense) => {
    const row = sheet.addRow([
      expense.date,
      expense.jobNo || "MISC",
      expense.description,
      expense.amount,
    ]);
    totalAmount += expense.amount;

    // Format date and amount cells
    row.getCell(1).numFmt = "dd/mm/yy";
    row.getCell(4).numFmt = '"$"#,##0.00';
  });

  // --- Total Row ---
  const totalRow = sheet.addRow(["", "", "Total", totalAmount]);
  totalRow.font = { bold: true };
  totalRow.getCell(4).numFmt = '"$"#,##0.00';
  totalRow.getCell(3).alignment = { horizontal: "right" };

  // --- Column Widths ---
  sheet.getColumn("A").width = 15;
  sheet.getColumn("B").width = 20;
  sheet.getColumn("C").width = 40;
  sheet.getColumn("D").width = 15;

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};
