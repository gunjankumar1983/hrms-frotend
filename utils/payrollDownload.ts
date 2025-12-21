import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generates a professional, well-structured PDF payslip.
 * Specifically handles Earnings (Basic, HRA, DA) and Deductions (PF, PT).
 */
export const generatePayslipPDF = (data: any, employeeName: string) => {
  // 1. Safety Check: If data is null/undefined, stop execution
  if (!data) {
    console.error("No payslip data provided");
    return;
  }

  const doc = new jsPDF();
  const formatCurrency = (num: any) => (num ? Number(num).toFixed(2) : "0.00");

  // Header Branding
  doc.setFontSize(22);
  doc.setTextColor(37, 99, 235); // Nexus Blue
  doc.text("NEXUS HRMS", 105, 20, { align: "center" });
  
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text("OFFICIAL PAYSLIP", 105, 30, { align: "center" });

  // Employee Details Section
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Employee: ${employeeName || 'N/A'}`, 14, 45);
  doc.text(`Employee ID: ${data.employeeId || 'N/A'}`, 14, 52);
  doc.text(`Period: ${data.month}/${data.year}`, 14, 59);

  // Well-Structured Salary Table (Earnings vs Deductions)
  autoTable(doc, {
    startY: 70,
    head: [['Earnings Description', 'Amount (INR)', 'Deductions Description', 'Amount (INR)']],
    body: [
      [
        'Basic Salary', formatCurrency(30000), // Fixed Amount
        'Provident Fund (PF)', formatCurrency(data.pf) // 12% Calculation
      ],
      [
        'HRA (12%)', formatCurrency(30000 * 0.12), 
        'Professional Tax (PT)', formatCurrency(data.pt || 200) // Fixed Amount
      ],
      [
        'DA (5%)', formatCurrency(30000 * 0.05), 
        '', ''
      ],
      // Totals Row
      [
        { content: 'Total Earnings', styles: { fontStyle: 'bold' } },
        { content: formatCurrency(data.grossSalary), styles: { fontStyle: 'bold' } },
        { content: 'Total Deductions', styles: { fontStyle: 'bold' } },
        { content: formatCurrency((data.pf || 0) + (data.pt || 0)), styles: { fontStyle: 'bold' } }
      ],
      // Net Salary Highlight Row
      [
        { content: 'NET TAKE-HOME PAY', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240], halign: 'center' } },
        { content: `Rs. ${formatCurrency(data.netSalary)}`, colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240], halign: 'center' } }
      ]
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] }, // Nexus Blue
    columnStyles: {
      1: { halign: 'right' },
      3: { halign: 'right' }
    }
  });

  // Footer note
  const finalY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text("This is a computer-generated document and does not require a physical signature.", 105, finalY, { align: "center" });

  // Save File with Dynamic Filename
  const fileName = `Payslip_${(employeeName || 'Employee').replace(/\s+/g, '_')}_${data.month}_${data.year}.pdf`;
  doc.save(fileName);
};