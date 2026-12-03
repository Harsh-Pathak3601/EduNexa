import React, { useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { RxCross2 } from "react-icons/rx"
import { Award, Download, FileText } from "lucide-react"
import toast from "react-hot-toast"


function generateCertificateId(courseId = "", userId = "") {
  const raw = `${courseId}${userId}`
  let hash = 0
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0
  }
  const code = hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6)
  const year = new Date().getFullYear()
  return `EDX-${year}-${code}`
}


function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ")
  let line = ""
  const lines = []

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " "
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      lines.push(line.trim())
      line = words[n] + " "
    } else {
      line = testLine
    }
  }
  lines.push(line.trim())

  const totalHeight = lines.length * lineHeight
  let currentY = y - totalHeight / 2 + lineHeight / 2
  for (const l of lines) {
    ctx.fillText(l, x, currentY)
    currentY += lineHeight
  }
}

function drawTaperedGoldLine(ctx, x1, x2, y, thickness = 3) {
  const grad = ctx.createLinearGradient(x1, y, x2, y)
  grad.addColorStop(0, "rgba(200, 151, 62, 0)")
  grad.addColorStop(0.15, "#C8973E")
  grad.addColorStop(0.5, "#E2B55A")
  grad.addColorStop(0.85, "#C8973E")
  grad.addColorStop(1, "rgba(200, 151, 62, 0)")
  ctx.strokeStyle = grad
  ctx.lineWidth = thickness
  ctx.beginPath()
  ctx.moveTo(x1, y)
  ctx.lineTo(x2, y)
  ctx.stroke()
}

function drawScallopedCircle(ctx, cx, cy, outerR, innerR, points) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

function drawStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
}


function renderCertificateCanvas({
  studentName,
  courseName,
  instructorName,
  completionDate,
  certificateId,
  totalLectures,
}) {
  const width = 2400
  const height = 1700
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")

  // 1. Warm ivory parchment background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height)
  bgGrad.addColorStop(0, "#FCF8F0")
  bgGrad.addColorStop(0.5, "#FFFDF9")
  bgGrad.addColorStop(1, "#F7EFE1")
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Subtle flowing silk wave overlays
  ctx.save()
  ctx.fillStyle = "rgba(226, 194, 134, 0.14)"
  ctx.beginPath()
  ctx.moveTo(0, 320)
  ctx.bezierCurveTo(320, 560, 120, 1080, 440, 1700)
  ctx.lineTo(0, 1700)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(width, 200)
  ctx.bezierCurveTo(width - 360, 520, width - 160, 1100, width - 480, 1700)
  ctx.lineTo(width, 1700)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // 2. Corner sweeping dark espresso & gold ribbons
  // Top-left ribbon
  ctx.save()
  const tlGold = ctx.createLinearGradient(0, 0, 420, 260)
  tlGold.addColorStop(0, "#8A5A19")
  tlGold.addColorStop(0.5, "#E0B256")
  tlGold.addColorStop(1, "#B8812A")
  ctx.fillStyle = tlGold
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(440, 0)
  ctx.bezierCurveTo(280, 70, 160, 150, 0, 290)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = "#2E1C0F"
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(310, 0)
  ctx.bezierCurveTo(180, 60, 95, 130, 0, 220)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Top-right ribbon
  ctx.save()
  const trGold = ctx.createLinearGradient(width - 520, 0, width, 380)
  trGold.addColorStop(0, "#B8812A")
  trGold.addColorStop(0.5, "#E5BA63")
  trGold.addColorStop(1, "#7A4D12")
  ctx.fillStyle = trGold
  ctx.beginPath()
  ctx.moveTo(width, 0)
  ctx.lineTo(width - 540, 0)
  ctx.bezierCurveTo(width - 330, 90, width - 140, 210, width, 420)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = "#2E1C0F"
  ctx.beginPath()
  ctx.moveTo(width, 0)
  ctx.lineTo(width - 470, 0)
  ctx.bezierCurveTo(width - 260, 80, width - 110, 170, width, 320)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Bottom-right ribbon
  ctx.save()
  const brGold = ctx.createLinearGradient(width - 780, height, width, height - 460)
  brGold.addColorStop(0, "#C9933B")
  brGold.addColorStop(0.5, "#E9C06B")
  brGold.addColorStop(1, "#9B681E")
  ctx.fillStyle = brGold
  ctx.beginPath()
  ctx.moveTo(width, height)
  ctx.lineTo(width - 780, height)
  ctx.bezierCurveTo(width - 480, height - 110, width - 200, height - 240, width, height - 490)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = "#2B1A0E"
  ctx.beginPath()
  ctx.moveTo(width, height)
  ctx.lineTo(width - 560, height)
  ctx.bezierCurveTo(width - 330, height - 90, width - 130, height - 210, width, height - 400)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // 3. Outer thin gold frame border
  ctx.strokeStyle = "#C8973E"
  ctx.lineWidth = 4
  ctx.strokeRect(56, 56, width - 112, height - 112)


  const bx = 210
  const by = 185
  ctx.save()
  const bookGrad = ctx.createLinearGradient(bx - 50, by - 40, bx + 50, by + 40)
  bookGrad.addColorStop(0, "#E2B55A")
  bookGrad.addColorStop(1, "#9A681C")
  ctx.fillStyle = bookGrad
  // Left page
  ctx.beginPath()
  ctx.moveTo(bx - 4, by - 28)
  ctx.quadraticCurveTo(bx - 32, by - 42, bx - 56, by - 26)
  ctx.lineTo(bx - 56, by + 32)
  ctx.quadraticCurveTo(bx - 32, by + 18, bx - 4, by + 34)
  ctx.closePath()
  ctx.fill()
  // Right page
  ctx.beginPath()
  ctx.moveTo(bx + 4, by - 28)
  ctx.quadraticCurveTo(bx + 32, by - 42, bx + 56, by - 26)
  ctx.lineTo(bx + 56, by + 32)
  ctx.quadraticCurveTo(bx + 32, by + 18, bx + 4, by + 34)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.textAlign = "left"
  ctx.font = "bold 70px Arial, sans-serif"
  ctx.fillStyle = "#26190F"
  ctx.fillText("Edu", 295, 200)
  const eduWidth = ctx.measureText("Edu").width
  ctx.fillStyle = "#C78E2E"
  ctx.fillText("Nexa", 295 + eduWidth, 200)

  ctx.fillStyle = "#5C4735"
  ctx.font = "600 18px Arial, sans-serif"
  ctx.fillText("L E A R N   •   P R A C T I C E   •   G R O W", 298, 236)

  //  Top-center Gold Medallion + Ribbons + Flanking Lines
  drawTaperedGoldLine(ctx, 760, 1020, 198, 3)
  drawTaperedGoldLine(ctx, 1380, 1640, 198, 3)

  // Hanging ribbons
  ctx.fillStyle = "#8C5B19"
  ctx.beginPath()
  ctx.moveTo(width / 2 - 42, 260)
  ctx.lineTo(width / 2 - 78, 365)
  ctx.lineTo(width / 2 - 36, 338)
  ctx.lineTo(width / 2 - 8, 365)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(width / 2 + 42, 260)
  ctx.lineTo(width / 2 + 78, 365)
  ctx.lineTo(width / 2 + 36, 338)
  ctx.lineTo(width / 2 + 8, 365)
  ctx.closePath()
  ctx.fill()

  // Medallion scalloped badge
  const mx = width / 2
  const my = 198
  const medGrad = ctx.createRadialGradient(mx, my, 20, mx, my, 105)
  medGrad.addColorStop(0, "#F3D17A")
  medGrad.addColorStop(1, "#B8812A")
  ctx.fillStyle = medGrad
  drawScallopedCircle(ctx, mx, my, 102, 90, 24)
  ctx.fill()

  ctx.beginPath()
  ctx.arc(mx, my, 74, 0, Math.PI * 2)
  ctx.fillStyle = "#2A190C"
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = "#E5B95C"
  ctx.stroke()

  // Graduation cap inside medallion
  ctx.fillStyle = "#F3D17A"
  ctx.beginPath()
  ctx.moveTo(mx, my - 30)
  ctx.lineTo(mx + 44, my - 10)
  ctx.lineTo(mx, my + 10)
  ctx.lineTo(mx - 44, my - 10)
  ctx.closePath()
  ctx.fill()
  ctx.fillRect(mx - 22, my + 6, 44, 16)
  ctx.strokeStyle = "#F3D17A"
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(mx + 38, my - 8)
  ctx.lineTo(mx + 38, my + 24)
  ctx.stroke()

  //Top-right Motto
  ctx.strokeStyle = "#C8973E"
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(1910, 152)
  ctx.lineTo(1910, 244)
  ctx.stroke()

  ctx.textAlign = "left"
  ctx.fillStyle = "#3A281A"
  ctx.font = "italic 30px Georgia, serif"
  ctx.fillText("Building Skills", 1938, 190)
  ctx.fillText("for a Better Tomorrow", 1938, 232)

  //Main Title
  ctx.textAlign = "center"
  ctx.fillStyle = "#1E140D"
  ctx.font = "bold 92px Georgia, serif"
  ctx.fillText("CERTIFICATE OF COMPLETION", width / 2, 470)

  // Subtitle flanked by gold lines
  drawTaperedGoldLine(ctx, 320, 740, 545, 3)
  drawTaperedGoldLine(ctx, width - 740, width - 320, 545, 3)
  ctx.fillStyle = "#3D2B1F"
  ctx.font = "600 28px Arial, sans-serif"
  ctx.fillText("T H I S   I S   P R O U D L Y   P R E S E N T E D   T O", width / 2, 555)

  // Student Name
  ctx.fillStyle = "#1F150E"
  ctx.font = "italic bold 132px Georgia, serif"
  ctx.fillText(studentName, width / 2, 745)
  drawTaperedGoldLine(ctx, 420, width - 420, 815, 4)

  // 9. Achievement line & Course Name
  ctx.fillStyle = "#3D2B1F"
  ctx.font = "italic 38px Georgia, serif"
  ctx.fillText(
    `for successfully completing all ${totalLectures} lectures of the course`,
    width / 2,
    895
  )

  ctx.fillStyle = "#1E140D"
  ctx.font = "bold 56px Georgia, serif"
  drawWrappedText(ctx, courseName, width / 2, 995, 1750, 70)

  //  Bottom Row: Instructor | 100% Complete Seal | Date
  const rowY = 1280
  // Left: Instructor
  ctx.textAlign = "center"
  ctx.fillStyle = "#1E140D"
  ctx.font = "italic 46px Georgia, serif"
  ctx.fillText(instructorName, 540, rowY)
  drawTaperedGoldLine(ctx, 270, 810, rowY + 34, 3)
  ctx.fillStyle = "#4A3728"
  ctx.font = "600 22px Arial, sans-serif"
  ctx.fillText("C O U R S E   I N S T R U C T O R", 540, rowY + 78)

  // Center: Scalloped 100% Complete Seal
  const sx = width / 2
  const sy = rowY + 25
  const sealGrad = ctx.createRadialGradient(sx, sy, 30, sx, sy, 145)
  sealGrad.addColorStop(0, "#F5D782")
  sealGrad.addColorStop(1, "#B8812A")
  ctx.fillStyle = sealGrad
  drawScallopedCircle(ctx, sx, sy, 145, 130, 28)
  ctx.fill()

  ctx.beginPath()
  ctx.arc(sx, sy, 108, 0, Math.PI * 2)
  ctx.fillStyle = "#26170C"
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = "#E8BC62"
  ctx.stroke()

  drawStar(ctx, sx, sy - 64, 15, 6, "#F3D17A")
  ctx.fillStyle = "#F6DF9D"
  ctx.font = "bold 46px Georgia, serif"
  ctx.fillText("100%", sx, sy + 6)
  ctx.font = "600 20px Arial, sans-serif"
  ctx.fillText("COMPLETE", sx, sy + 36)
  drawStar(ctx, sx - 26, sy + 68, 9, 4, "#F3D17A")
  drawStar(ctx, sx, sy + 72, 11, 5, "#F3D17A")
  drawStar(ctx, sx + 26, sy + 68, 9, 4, "#F3D17A")

  // Right: Date of Completion
  ctx.fillStyle = "#1E140D"
  ctx.font = "italic 44px Georgia, serif"
  ctx.fillText(completionDate, width - 540, rowY)
  drawTaperedGoldLine(ctx, width - 810, width - 270, rowY + 34, 3)
  ctx.fillStyle = "#4A3728"
  ctx.font = "600 22px Arial, sans-serif"
  ctx.fillText("D A T E   O F   C O M P L E T I O N", width - 540, rowY + 78)

  // Footer Certificate ID
  drawTaperedGoldLine(ctx, 680, 900, 1555, 2)
  drawTaperedGoldLine(ctx, width - 900, width - 680, 1555, 2)
  ctx.fillStyle = "#4A3728"
  ctx.font = "600 24px monospace"
  ctx.fillText(`Certificate ID: ${certificateId}`, width / 2, 1564)

  return canvas
}

function canvasToPdfBlob(canvas) {
  const dataUrl = canvas.toDataURL("image/jpeg", 0.95)
  const base64 = dataUrl.split(",")[1]
  const binaryStr = atob(base64)
  const imgBytes = new Uint8Array(binaryStr.length)
  for (let i = 0; i < binaryStr.length; i++) {
    imgBytes[i] = binaryStr.charCodeAt(i)
  }

  const encoder = new TextEncoder()
  const chunks = []
  const offsets = [0]
  let totalLength = 0

  const pushStr = (str) => {
    const bytes = encoder.encode(str)
    chunks.push(bytes)
    totalLength += bytes.length
  }

  const pushObj = (id, bodyStr, binaryTail = null, closingStr = "") => {
    offsets[id] = totalLength
    pushStr(`${id} 0 obj\n${bodyStr}`)
    if (binaryTail) {
      chunks.push(binaryTail)
      totalLength += binaryTail.length
      pushStr(closingStr)
    }
    pushStr("\nendobj\n")
  }

  pushStr("%PDF-1.4\n")
  pushObj(1, "<< /Type /Catalog /Pages 2 0 R >>")
  pushObj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
  pushObj(
    3,
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>"
  )
  pushObj(
    4,
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`,
    imgBytes,
    "\nendstream"
  )

  const contentStream = "q 842 0 0 595 0 0 cm /Im0 Do Q"
  pushObj(
    5,
    `<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream`
  )

  const xrefStart = totalLength
  pushStr(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`)
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`)
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  )

  return new Blob(chunks, { type: "application/pdf" })
}

export default function CertificateModal({ setCertificateModal }) {
  const { user } = useSelector((state) => state.profile)
  const { courseEntireData, totalNoOfLectures } = useSelector(
    (state) => state.viewCourse
  )
  const [downloading, setDownloading] = useState(false)

  const studentName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Student"
  const courseName = courseEntireData?.courseName || "Course"
  const instructorName =
    `${courseEntireData?.instructor?.firstName || ""} ${courseEntireData?.instructor?.lastName || ""
      }`.trim() || "Edunexa Instructor"

  const completionDate = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    []
  )

  const certificateId = useMemo(
    () => generateCertificateId(courseEntireData?._id, user?._id),
    [courseEntireData?._id, user?._id]
  )

  const safeFileName = courseName
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")

  const handleDownloadPdf = () => {
    setDownloading(true)
    try {
      const canvas = renderCertificateCanvas({
        studentName,
        courseName,
        instructorName,
        completionDate,
        certificateId,
        totalLectures: totalNoOfLectures,
      })
      const pdfBlob = canvasToPdfBlob(canvas)
      const url = URL.createObjectURL(pdfBlob)
      const link = document.createElement("a")
      link.href = url
      link.download = `Edunexa-Certificate-${safeFileName}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      toast.success("Certificate PDF downloaded!")
    } catch (err) {
      console.error(err)
      toast.error("Failed to generate PDF")
    } finally {
      setDownloading(false)
    }
  }

  const handleDownloadPng = () => {
    setDownloading(true)
    try {
      const canvas = renderCertificateCanvas({
        studentName,
        courseName,
        instructorName,
        completionDate,
        certificateId,
        totalLectures: totalNoOfLectures,
      })
      const url = canvas.toDataURL("image/png")
      const link = document.createElement("a")
      link.href = url
      link.download = `Edunexa-Certificate-${safeFileName}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success("Certificate image downloaded!")
    } catch (err) {
      console.error(err)
      toast.error("Failed to generate image")
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] !mt-0 grid h-screen w-screen place-items-center overflow-auto bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl rounded-xl border border-richblack-600 bg-richblack-900 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-richblack-700 bg-richblack-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-6 w-6 text-yellow-50" />
            <h2 className="text-lg font-semibold text-richblack-5">
              Course Completion Certificate
            </h2>
          </div>
          <button
            onClick={() => setCertificateModal(false)}
            className="rounded-lg p-1.5 text-richblack-300 hover:bg-richblack-700 hover:text-richblack-5 transition"
            aria-label="Close certificate modal"
          >
            <RxCross2 className="text-xl" />
          </button>
        </div>

        {/* Ivory, Gold & Espresso Certificate Live Preview */}
        <div className="p-6">
          <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-[#FCF8F0] via-[#FFFDF9] to-[#F7EFE1] p-4 sm:p-6 text-[#1E140D] shadow-xl">
            {/* Corner Sweeping Ribbons (SVG) */}
            <svg
              className="pointer-events-none absolute top-0 left-0 h-20 w-36 sm:h-28 sm:w-48"
              viewBox="0 0 200 120"
              preserveAspectRatio="none"
            >
              <path d="M0,0 L200,0 C125,35 70,70 0,120 Z" fill="#C9933B" />
              <path d="M0,0 L145,0 C85,30 45,60 0,95 Z" fill="#2E1C0F" />
            </svg>
            <svg
              className="pointer-events-none absolute top-0 right-0 h-24 w-40 sm:h-32 sm:w-56"
              viewBox="0 0 220 140"
              preserveAspectRatio="none"
            >
              <path d="M220,0 L0,0 C90,35 160,75 220,140 Z" fill="#C9933B" />
              <path d="M220,0 L35,0 C115,32 175,65 220,110 Z" fill="#2E1C0F" />
            </svg>
            <svg
              className="pointer-events-none absolute bottom-0 right-0 h-24 w-48 sm:h-32 sm:w-64"
              viewBox="0 0 260 140"
              preserveAspectRatio="none"
            >
              <path d="M260,140 L0,140 C100,105 190,65 260,0 Z" fill="#D4A24C" />
              <path d="M260,140 L80,140 C150,110 210,75 260,25 Z" fill="#2B1A0E" />
            </svg>

            {/* Thin Gold Frame */}
            <div className="relative border-2 border-[#C8973E] px-4 py-6 sm:px-10 sm:py-8">
              {/* Top Header Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4">
                {/* Top-Left Brand */}
                <div className="flex items-center justify-center sm:justify-start gap-2.5">
                  <svg className="h-9 w-9 shrink-0" viewBox="0 0 48 48" fill="none">
                    <path
                      d="M22 12C17 8 10 9 5 13V37C10 33 17 32 22 36V12Z"
                      fill="#C9933B"
                    />
                    <path
                      d="M26 12C31 8 38 9 43 13V37C38 33 31 32 26 36V12Z"
                      fill="#E0B256"
                    />
                  </svg>
                  <div className="text-left">
                    <div className="text-xl font-bold leading-none tracking-tight">
                      <span className="text-[#26190F]">Edu</span>
                      <span className="text-[#C78E2E]">Nexa</span>
                    </div>
                    <p className="mt-1 text-[8px] font-semibold tracking-[0.2em] text-[#5C4735] uppercase">
                      Learn • Practice • Grow
                    </p>
                  </div>
                </div>

                {/* Top-Center Medallion */}
                <div className="flex items-center justify-center gap-2">
                  <div className="hidden sm:block h-[1.5px] w-12 bg-gradient-to-r from-transparent to-[#C8973E]" />
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#D4A24C] bg-[#2A190C] shadow-md">
                    <svg className="h-7 w-7 text-[#F3D17A]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zm-6.8 9.27L12 16l6.8-3.73V16c0 2.21-3.04 4-6.8 4s-6.8-1.79-6.8-4v-3.73z" />
                    </svg>
                  </div>
                  <div className="hidden sm:block h-[1.5px] w-12 bg-gradient-to-l from-transparent to-[#C8973E]" />
                </div>

                {/* Top-Right Motto */}
                <div className="hidden sm:flex items-center justify-end gap-2.5 text-right">
                  <div className="h-9 w-[2px] bg-[#C8973E]" />
                  <p className="font-serif italic text-xs leading-snug text-[#3A281A] text-left">
                    Building Skills
                    <br />
                    for a Better Tomorrow
                  </p>
                </div>
              </div>

              {/* Center Title */}
              <div className="mt-6 text-center">
                <h3 className="font-serif text-xl sm:text-3xl font-bold tracking-wide text-[#1E140D]">
                  CERTIFICATE OF COMPLETION
                </h3>

                <div className="mt-2 flex items-center justify-center gap-3">
                  <span className="h-[1px] w-12 sm:w-24 bg-gradient-to-r from-transparent to-[#C8973E]" />
                  <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] text-[#3D2B1F] uppercase">
                    This is proudly presented to
                  </span>
                  <span className="h-[1px] w-12 sm:w-24 bg-gradient-to-l from-transparent to-[#C8973E]" />
                </div>

                {/* Student Name */}
                <p className="mt-4 font-serif italic font-bold text-3xl sm:text-5xl text-[#1F150E]">
                  {studentName}
                </p>
                <div className="mx-auto mt-2 h-[1.5px] w-3/4 bg-gradient-to-r from-transparent via-[#C8973E] to-transparent" />

                <p className="mt-3 font-serif italic text-xs sm:text-sm text-[#3D2B1F]">
                  for successfully completing all {totalNoOfLectures} lectures of the course
                </p>
                <p className="mt-1 font-serif text-lg sm:text-2xl font-bold text-[#1E140D]">
                  {courseName}
                </p>
              </div>

              {/* Bottom Signature & Seal Row */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 items-center gap-6 text-center">
                <div className="flex flex-col items-center">
                  <span className="font-serif italic text-base sm:text-lg text-[#1E140D]">
                    {instructorName}
                  </span>
                  <div className="mt-1 h-[1.5px] w-40 bg-gradient-to-r from-transparent via-[#C8973E] to-transparent" />
                  <span className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#4A3728] uppercase">
                    Course Instructor
                  </span>
                </div>

                <div className="flex justify-center">
                  <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-[#D4A24C] bg-[#26170C] text-[#F6DF9D] shadow-md">
                    <span className="text-[10px] leading-none text-[#F3D17A]">★</span>
                    <span className="mt-0.5 font-serif text-base font-bold leading-none">
                      100%
                    </span>
                    <span className="mt-0.5 text-[7px] font-semibold tracking-wider uppercase">
                      Complete
                    </span>
                    <span className="mt-0.5 text-[8px] leading-none text-[#F3D17A]">
                      ★★★
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <span className="font-serif italic text-base sm:text-lg text-[#1E140D]">
                    {completionDate}
                  </span>
                  <div className="mt-1 h-[1.5px] w-40 bg-gradient-to-r from-transparent via-[#C8973E] to-transparent" />
                  <span className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#4A3728] uppercase">
                    Date of Completion
                  </span>
                </div>
              </div>

              {/* Footer ID */}
              <div className="mt-6 flex items-center justify-center gap-3">
                <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#C8973E]" />
                <p className="font-mono text-[11px] font-semibold text-[#4A3728]">
                  Certificate ID: {certificateId}
                </p>
                <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#C8973E]" />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              onClick={handleDownloadPng}
              disabled={downloading}
              className="flex items-center gap-2 rounded-lg border border-richblack-600 bg-richblack-800 px-4 py-2.5 text-sm font-semibold text-richblack-50 hover:bg-richblack-700 transition disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="flex items-center gap-2 rounded-lg bg-yellow-50 px-5 py-2.5 text-sm font-semibold text-richblack-900 hover:bg-yellow-100 transition disabled:opacity-50"
            >
              <FileText className="h-4 w-4" />
              {downloading ? "Generating..." : "Download PDF"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
