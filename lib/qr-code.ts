import QRCode from "qrcode"

export interface QRCodeData {
  type: "attendance" | "location"
  // support both camelCase and snake_case used across the codebase
  locationId?: string
  location_id?: string
  timestamp: number
  signature: string
  // optional GPS info that some callers attach
  userLatitude?: number
  userLongitude?: number
}

// Also export under the old expected names to tolerate usages elsewhere
export type QRCodeDataExport = QRCodeData

export default QRCode

export async function generateQRCode(data: QRCodeData): Promise<string> {
  const qrData = JSON.stringify(data)
  try {
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: "M",
      type: "image/png",
      quality: 0.92,
      margin: 1,
      color: {
        dark: "#2D5016", // QCC primary green
        light: "#FFFFFF",
      },
      width: 256,
    })
    return qrCodeDataURL
  } catch (error) {
    throw new Error("Failed to generate QR code")
  }
}

export function parseQRCode(qrData: string): QRCodeData | null {
  try {
    const parsed = JSON.parse(qrData)

    // allow either locationId or location_id
    if (!parsed || !parsed.type || !parsed.timestamp || !parsed.signature) return null

    const normalized: QRCodeData = {
      type: parsed.type,
      timestamp: parsed.timestamp,
      signature: parsed.signature,
      locationId: parsed.locationId || parsed.location_id,
      location_id: parsed.location_id || parsed.locationId,
      userLatitude: parsed.userLatitude ?? parsed.userLatitude,
      userLongitude: parsed.userLongitude ?? parsed.userLongitude,
    }

    return normalized
  } catch {
    return null
  }
}

export function parseLocationCode(code: string): { locationCode: string } | null {
  const cleanCode = code.trim().toUpperCase()
  if (cleanCode.length >= 2 && /^[A-Z0-9]+$/.test(cleanCode)) {
    return { locationCode: cleanCode }
  }
  return null
}

export function generateSignature(locationId: string, timestamp: number): string {
  // Simple signature generation - in production, use proper cryptographic signing
  const data = `${locationId}-${timestamp}-QCC-ATTENDANCE`
  return btoa(data).slice(0, 16)
}

export function validateQRCode(qrData: QRCodeData): { isValid: boolean; reason?: string } {
  const now = Date.now()
  const maxAge = 5 * 60 * 1000 // 5 minutes

  // Check if QR code is not too old
  if (now - qrData.timestamp > maxAge) {
    return { isValid: false, reason: "QR code has expired" }
  }

  // Validate signature
  const loc = qrData.locationId || qrData.location_id
  if (!loc) return { isValid: false, reason: "Missing location id" }
  const expectedSignature = generateSignature(String(loc), qrData.timestamp)
  if (qrData.signature !== expectedSignature) {
    return { isValid: false, reason: "Invalid QR code signature" }
  }

  return { isValid: true }
}
