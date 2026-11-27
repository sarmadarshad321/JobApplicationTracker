const PDFDocument = require('pdfkit');
const Job = require('../models/Job');

// @desc Generate PDF report of all jobs for the user
// @route GET /api/report/pdf
// @access Private
const generatePdfReport = async (req, res, next) => {
  try {
    const jobs = await Job.find({ user: req.user._id }).sort({ appliedDate: -1 });

    // Build PDF in memory then send as buffer
    const pdfBuffer = await new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const pageWidth = doc.page.width - 100; // subtract margins

      // ── Title ──
      doc
        .fontSize(22)
        .font('Helvetica-Bold')
        .fillColor('#1e293b')
        .text('Job Application Report', { align: 'center' });

      doc.moveDown(0.4);

      // Generated date
      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#64748b')
        .text(`Generated: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`, { align: 'center' });

      doc.moveDown(0.4);

      // Summary stats
      const total = jobs.length;
      const interview = jobs.filter((j) => j.status === 'Interview').length;
      const offer = jobs.filter((j) => j.status === 'Offer').length;
      const rejected = jobs.filter((j) => j.status === 'Rejected').length;

      doc
        .fontSize(11)
        .font('Helvetica')
        .fillColor('#334155')
        .text(
          `Total: ${total}   |   Interviews: ${interview}   |   Offers: ${offer}   |   Rejected: ${rejected}`,
          { align: 'center' }
        );

      doc.moveDown(1);

      // ── Table header ──
      const colX = { company: 50, position: 190, status: 360, date: 460 };
      const headerY = doc.y;

      doc
        .rect(50, headerY, pageWidth, 22)
        .fill('#6366f1');

      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#ffffff');

      doc.text('Company',      colX.company,   headerY + 6, { width: 130 });
      doc.text('Position',     colX.position,  headerY + 6, { width: 160 });
      doc.text('Status',       colX.status,    headerY + 6, { width: 90 });
      doc.text('Applied Date', colX.date,      headerY + 6, { width: 90 });

      let rowY = headerY + 28;
      let isEven = false;

      jobs.forEach((job) => {
        // Alternate row background
        if (isEven) {
          doc.rect(50, rowY, pageWidth, 20).fill('#f8fafc');
        }
        isEven = !isEven;

        const applied = job.appliedDate
          ? new Date(job.appliedDate).toLocaleDateString()
          : '-';

        // Status badge color
        const statusColor =
          job.status === 'Offer'     ? '#10b981' :
          job.status === 'Interview' ? '#f59e0b' :
          job.status === 'Rejected'  ? '#ef4444' : '#6366f1';

        doc
          .fontSize(9)
          .font('Helvetica')
          .fillColor('#1e293b');

        doc.text(job.company  || '-', colX.company,  rowY + 5, { width: 130, ellipsis: true });
        doc.text(job.position || '-', colX.position, rowY + 5, { width: 160, ellipsis: true });

        // Colored status dot
        doc.circle(colX.status + 5, rowY + 10, 4).fill(statusColor);
        doc.fillColor('#1e293b').text(job.status, colX.status + 14, rowY + 5, { width: 80 });

        doc.text(applied, colX.date, rowY + 5, { width: 90 });

        // Divider line
        doc
          .moveTo(50, rowY + 20)
          .lineTo(50 + pageWidth, rowY + 20)
          .strokeColor('#e2e8f0')
          .lineWidth(0.5)
          .stroke();

        rowY += 22;

        // Page break if needed
        if (rowY > doc.page.height - 80) {
          doc.addPage();
          rowY = 50;
        }
      });

      // Footer
      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor('#94a3b8')
        .text('JobTrack – Job Application Tracker', 50, doc.page.height - 50, {
          align: 'center',
          width: pageWidth
        });

      doc.end();
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="job-report.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF GENERATION ERROR:', err);
    next(err);
  }
};

// @desc Generate CSV report of all jobs for the user
// @route GET /api/report/csv
// @access Private
const generateCsvReport = async (req, res, next) => {
  try {
    const jobs = await Job.find({ user: req.user._id }).sort({ appliedDate: -1 });

    // Helper function to escape CSV fields (handle commas, quotes, newlines)
    const escapeCSV = (field) => {
      if (field === null || field === undefined) return '';
      const str = String(field);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // CSV Header
    const headers = [
      'Company',
      'Position',
      'Location',
      'Status',
      'Priority',
      'Source',
      'Salary',
      'Applied Date',
      'Interview Date',
      'Follow Up Date',
      'Contact Person',
      'Contact Email',
      'Job Link',
      'Application URL',
      'Tags',
      'Notes',
      'Archived'
    ];

    let csvContent = headers.join(',') + '\n';

    // CSV Rows
    jobs.forEach((job) => {
      const row = [
        escapeCSV(job.company),
        escapeCSV(job.position),
        escapeCSV(job.location),
        escapeCSV(job.status),
        escapeCSV(job.priority),
        escapeCSV(job.source),
        escapeCSV(job.salary),
        job.appliedDate ? new Date(job.appliedDate).toLocaleDateString() : '',
        job.interviewDate ? new Date(job.interviewDate).toLocaleDateString() : '',
        job.followUpDate ? new Date(job.followUpDate).toLocaleDateString() : '',
        escapeCSV(job.contactPerson),
        escapeCSV(job.contactEmail),
        escapeCSV(job.jobLink),
        escapeCSV(job.applicationUrl),
        escapeCSV(job.tags ? job.tags.join('; ') : ''),
        escapeCSV(job.notes),
        job.archived ? 'Yes' : 'No'
      ];
      csvContent += row.join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="job-applications.csv"');
    res.send(csvContent);
  } catch (err) {
    console.error('CSV GENERATION ERROR:', err);
    next(err);
  }
};

module.exports = { generatePdfReport, generateCsvReport };

