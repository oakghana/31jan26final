declare module "@/components/ui/radio-group" {
  export const RadioGroup: any
  export const RadioGroupItem: any
}

declare module "@/components/ui/calendar" {
  export const Calendar: any
}

declare module "@/components/ui/popover" {
  export const Popover: any
  export const PopoverTrigger: any
  export const PopoverContent: any
}

declare module "@/components/ui/advanced-search" {
  export type SearchFilter = any
  export type SearchPreset = any
}

declare global {
  interface Navigator {
    deviceMemory?: number
  }
}
