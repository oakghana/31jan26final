declare module "qrcode" {
  const QRCode: any
  export default QRCode
}

declare namespace nodemailer {
  interface Transporter {}
  interface SendMailOptions { [key: string]: any }
}

declare module "nodemailer" {
  export = nodemailer
}

declare global {
  namespace JSX {
    // Allow async Server Components (Promise<Element>) in JSX for Next.js app router
    interface Element extends Promise<any> {}
  }
}
