declare global {
  interface Navigator {
    deviceMemory?: number
  }

  interface ServiceWorkerRegistration {
    sync?: {
      register(tag: string): Promise<void>
    }
  }
}

declare module "jspdf" {
  // Minimal stub for autoTable plugin
  interface jsPDF {
    autoTable?: any
  }
  const jsPDF: any
  export = jsPDF
}

export {}
