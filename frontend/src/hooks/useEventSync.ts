import React, { useEffect } from 'react'


// Simple event bus for cross-component communication
// Zero dependencies - uses native browser APIs


export const EVENTS = {
  ASSIGNMENT_CHANGED: 'assignment-changed',
  DRIVER_UPDATED: 'driver-updated',
  VEHICLE_UPDATED: 'vehicle-updated'
}

export const emitEvent = (eventName: string, detail?: any) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName, { detail }))
  }
}

export const useEventSync = (eventName: string, callback: (detail?: any) => void) => {
  if (typeof window !== 'undefined') {
    React.useEffect(() => {
      const handler = (event: CustomEvent) => {
        callback(event.detail)
      }
      
      window.addEventListener(eventName, handler as EventListener)
      return () => window.removeEventListener(eventName, handler as EventListener)
    }, [eventName, callback])
  }
}