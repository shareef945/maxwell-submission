import React, { useState, useEffect } from 'react'
import Layout from '@/components/common/Layout'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useAuditLogs } from '@/hooks/useAuditLogs'
import { useAuth } from '@/context/AuthContext'
import { Role } from '@/types'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { driverService } from '@/services/driver.service'
import { vehicleService } from '@/services/vehicle.service'
import { assignmentService } from '@/services/assignment.service'

export default function AuditLogsPage() {
  const { hasRole } = useAuth()
  const { logs, loading, filters, setFilters, clearFilters, fetchLogs } = useAuditLogs()
  const [selectedLog, setSelectedLog] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Store all names for lookup
  const [driverNames, setDriverNames] = useState<Record<string, string>>({})
  const [vehicleNames, setVehicleNames] = useState<Record<string, string>>({})
  const [assignmentDetails, setAssignmentDetails] = useState<Record<string, any>>({})
  const [searchTerm, setSearchTerm] = useState('')

  // Fetch ALL driver, vehicle, and assignment names
  useEffect(() => {
    const fetchAllNames = async () => {
      const driverMap: Record<string, string> = {}
      const vehicleMap: Record<string, string> = {}
      const assignmentMap: Record<string, any> = {}
      
      for (const log of logs) {
        // Get driver names
        if (log.entity === 'DRIVER' && log.entityId && !driverMap[log.entityId]) {
          try {
            const driver = await driverService.getDriverById(log.entityId)
            driverMap[log.entityId] = driver.fullName
          } catch {
            driverMap[log.entityId] = 'Unknown Driver'
          }
        }
        
        // Get vehicle names
        if (log.entity === 'VEHICLE' && log.entityId && !vehicleMap[log.entityId]) {
          try {
            const vehicle = await vehicleService.getVehicleById(log.entityId)
            vehicleMap[log.entityId] = `${vehicle.registrationNumber} (${vehicle.make || ''} ${vehicle.model || ''})`.trim()
          } catch {
            vehicleMap[log.entityId] = 'Unknown Vehicle'
          }
        }
        
        // Get assignment details - THIS IS KEY FOR SHOWING DRIVER NAMES
        if (log.entity === 'ASSIGNMENT' && log.entityId) {
          try {
            // Try to get full assignment details including current driver
            const assignment = await assignmentService.getAssignmentById(log.entityId)
            if (assignment) {
              assignmentMap[log.entityId] = assignment
            }
          } catch {
            // Fallback to log data
            if (log.newValue || log.oldValue) {
              assignmentMap[log.entityId] = {
                vehicle: log.newValue?.vehicle || log.oldValue?.vehicle,
                driver: log.newValue?.driver || log.oldValue?.driver
              }
            }
          }
        }

        // Also get driver names from assignment data
        if (log.entity === 'ASSIGNMENT') {
          if (log.newValue?.driver?.id && !driverMap[log.newValue.driver.id]) {
            driverMap[log.newValue.driver.id] = log.newValue.driver.fullName
          }
          if (log.oldValue?.driver?.id && !driverMap[log.oldValue.driver.id]) {
            driverMap[log.oldValue.driver.id] = log.oldValue.driver.fullName
          }
        }
      }
      
      setDriverNames(driverMap)
      setVehicleNames(vehicleMap)
      setAssignmentDetails(assignmentMap)
    }
    
    if (logs.length > 0) {
      fetchAllNames()
    }
  }, [logs])

  // Normalize database action names
  const normalizeAction = (action: string) => {
    if (!action) return 'UNKNOWN'
    if (action.includes('create')) return 'CREATE'
    if (action.includes('update')) return 'UPDATE'
    if (action.includes('delete')) return 'DELETE'
    if (action.includes('soft_delete')) return 'DEACTIVATE'
    if (action.includes('restore')) return 'RESTORE'
    if (action.includes('assign')) return 'ASSIGN'
    if (action.includes('unassign')) return 'UNASSIGN'
    if (action.includes('login')) return 'LOGIN'
    if (action.includes('logout')) return 'LOGOUT'
    return action.toUpperCase()
  }

  // Format action for display
  const formatAction = (action: string) => {
    const normalized = normalizeAction(action)
    return normalized.charAt(0) + normalized.slice(1).toLowerCase()
  }

  if (!hasRole([Role.ADMIN])) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-900">Access Denied</h2>
          <p className="mt-2 text-gray-600">Admin access required</p>
        </div>
      </Layout>
    )
  }

  // Get the actual name for display
  const getDisplayName = (log: any) => {
    switch (log.entity) {
      case 'DRIVER':
        return driverNames[log.entityId] || 'Unknown Driver'
      case 'VEHICLE':
        return vehicleNames[log.entityId] || 'Unknown Vehicle'
      case 'ASSIGNMENT':
        const assignment = assignmentDetails[log.entityId]
        if (assignment?.driver?.fullName && assignment?.vehicle?.registrationNumber) {
          return `${assignment.vehicle.registrationNumber} → ${assignment.driver.fullName}`
        }
        return 'Unknown Assignment'
      case 'USER':
        return log.user?.name || 'Unknown User'
      default:
        return log.entityId?.slice(0, 8) + '...' || 'Unknown'
    }
  }

  // Human readable action descriptions with ACTUAL NAMES
  const getActionDescription = (log: any) => {
    const userName = log.user?.name || 'System'
    
    switch (log.entity) {
      case 'DRIVER':
        const driverName = driverNames[log.entityId] || 'Unknown Driver'
        if (log.action.includes('create')) return `${userName} added new driver ${driverName}`
        if (log.action.includes('update')) return `${userName} updated driver ${driverName}`
        if (log.action.includes('soft_delete')) return `${userName} deactivated driver ${driverName}`
        if (log.action.includes('restore')) return `${userName} reactivated driver ${driverName}`
        break
        
      case 'VEHICLE':
        const vehicleName = vehicleNames[log.entityId] || 'Unknown Vehicle'
        if (log.action.includes('create')) return `${userName} added new vehicle ${vehicleName}`
        if (log.action.includes('update')) return `${userName} updated vehicle ${vehicleName}`
        if (log.action.includes('delete')) return `${userName} removed vehicle ${vehicleName}`
        break
        
      case 'ASSIGNMENT':
        const assignment = assignmentDetails[log.entityId]
        
        if (log.action.includes('assign')) {
          // Try to get driver name from multiple sources
          let driverName = 'Unknown Driver'
          let vehicleName = 'Unknown Vehicle'
          
          if (assignment?.driver?.fullName) {
            driverName = assignment.driver.fullName
          } else if (log.newValue?.driver?.fullName) {
            driverName = log.newValue.driver.fullName
          }
          
          if (assignment?.vehicle?.registrationNumber) {
            vehicleName = `${assignment.vehicle.registrationNumber} (${assignment.vehicle.make || ''} ${assignment.vehicle.model || ''})`.trim()
          } else if (log.newValue?.vehicle?.registrationNumber) {
            vehicleName = `${log.newValue.vehicle.registrationNumber} (${log.newValue.vehicle.make || ''} ${log.newValue.vehicle.model || ''})`.trim()
          }
          
          return `${userName} assigned ${vehicleName} to ${driverName}`
        }
        
        if (log.action.includes('unassign')) {
          let driverName = 'Unknown Driver'
          let vehicleName = 'Unknown Vehicle'
          
          if (assignment?.driver?.fullName) {
            driverName = assignment.driver.fullName
          } else if (log.oldValue?.driver?.fullName) {
            driverName = log.oldValue.driver.fullName
          }
          
          if (assignment?.vehicle?.registrationNumber) {
            vehicleName = `${assignment.vehicle.registrationNumber} (${assignment.vehicle.make || ''} ${assignment.vehicle.model || ''})`.trim()
          } else if (log.oldValue?.vehicle?.registrationNumber) {
            vehicleName = `${log.oldValue.vehicle.registrationNumber} (${log.oldValue.vehicle.make || ''} ${log.oldValue.vehicle.model || ''})`.trim()
          }
          
          return `${userName} unassigned ${vehicleName} from ${driverName}`
        }
        break
        
      case 'USER':
        if (log.action.includes('login')) return `${userName} logged in`
        if (log.action.includes('logout')) return `${userName} logged out`
        break
    }
    
    return `${userName} ${log.action.replace('_', ' ')} ${log.entity.toLowerCase()}`
  }

  // Filter logs by search term
  const filteredLogs = logs.filter(log => {
    if (!searchTerm) return true
    
    const searchLower = searchTerm.toLowerCase()
    const description = getActionDescription(log).toLowerCase()
    const driverName = driverNames[log.entityId]?.toLowerCase() || ''
    const vehicleName = vehicleNames[log.entityId]?.toLowerCase() || ''
    const userName = log.user?.name?.toLowerCase() || ''
    
    // Also search in assignment driver names
    let assignmentDriverName = ''
    if (log.entity === 'ASSIGNMENT') {
      const assignment = assignmentDetails[log.entityId]
      if (assignment?.driver?.fullName) {
        assignmentDriverName = assignment.driver.fullName.toLowerCase()
      } else if (log.newValue?.driver?.fullName) {
        assignmentDriverName = log.newValue.driver.fullName.toLowerCase()
      } else if (log.oldValue?.driver?.fullName) {
        assignmentDriverName = log.oldValue.driver.fullName.toLowerCase()
      }
    }
    
    return description.includes(searchLower) || 
           driverName.includes(searchLower) || 
           vehicleName.includes(searchLower) ||
           assignmentDriverName.includes(searchLower) ||
           userName.includes(searchLower)
  })

  const getActionColor = (action: string) => {
    const normalized = normalizeAction(action)
    switch (normalized) {
      case 'CREATE': return 'bg-green-100 text-green-800'
      case 'UPDATE': return 'bg-blue-100 text-blue-800'
      case 'DEACTIVATE': return 'bg-red-100 text-red-800'
      case 'DELETE': return 'bg-red-100 text-red-800'
      case 'RESTORE': return 'bg-green-100 text-green-800'
      case 'ASSIGN': return 'bg-purple-100 text-purple-800'
      case 'UNASSIGN': return 'bg-orange-100 text-orange-800'
      case 'LOGIN': return 'bg-indigo-100 text-indigo-800'
      case 'LOGOUT': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getEntityIcon = (entity: string) => {
    switch (entity) {
      case 'DRIVER': return '👤'
      case 'VEHICLE': return '🚛'
      case 'ASSIGNMENT': return '📋'
      case 'USER': return '🔐'
      default: return '📝'
    }
  }

  const formatIpAddress = (ip: string | null) => {
    if (!ip) return '—'
    if (ip === '::1' || ip === '127.0.0.1') return 'localhost'
    return ip
  }

  const formatUserAgent = (ua: string | null) => {
    if (!ua) return '—'
    if (ua.includes('Chrome')) return 'Chrome'
    if (ua.includes('Firefox')) return 'Firefox'
    if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari'
    if (ua.includes('Edg')) return 'Edge'
    return 'Unknown'
  }

  return (
    <Layout allowedRoles={[Role.ADMIN]}>
      <div className="space-y-6">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Audit Logs</h1>
            <p className="mt-1 text-sm text-gray-600">
              Complete history of all system actions
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <button
              onClick={clearFilters}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search by Driver, Vehicle, or Registration
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="e.g. Michael Otieno, Hilux, KCD 123A..."
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Entity</label>
              <select
                value={filters.entity}
                onChange={(e) => setFilters({ ...filters, entity: e.target.value })}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">All Entities</option>
                <option value="DRIVER">Drivers</option>
                <option value="VEHICLE">Vehicles</option>
                <option value="ASSIGNMENT">Assignments</option>
                <option value="USER">Users</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select
                value={filters.action}
                onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="">All Actions</option>
                <option value="CREATE">Create</option>
                <option value="UPDATE">Update</option>
                <option value="DEACTIVATE">Deactivate</option>
                <option value="DELETE">Delete</option>
                <option value="RESTORE">Restore</option>
                <option value="ASSIGN">Assign</option>
                <option value="UNASSIGN">Unassign</option>
                <option value="LOGIN">Login</option>
                <option value="LOGOUT">Logout</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => fetchLogs()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Audit Logs - Clean Timeline */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No audit logs found
                </div>
              ) : (
                filteredLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setSelectedLog(log)
                      setIsModalOpen(true)
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm text-gray-900 font-medium">
                          {getActionDescription(log)}
                        </p>
                        
                        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                          <span className="flex items-center">
                            <span className="mr-1">👤</span> {log.user?.name || 'System'}
                          </span>
                          <span className="flex items-center">
                            <span className="mr-1">⏱️</span> {format(new Date(log.createdAt), 'MMM d, yyyy HH:mm')}
                          </span>
                          <span className="flex items-center">
                            <span className="mr-1">🌐</span> {formatIpAddress(log.ipAddress)}
                          </span>
                          <span className="flex items-center">
                            <span className="mr-1">💻</span> {formatUserAgent(log.userAgent)}
                          </span>
                        </div>
                      </div>
                      
                      <span className={`ml-4 px-2.5 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getActionColor(log.action)}`}>
                        {getEntityIcon(log.entity)} {formatAction(log.action)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Details Modal - SHOWS DRIVER NAMES FOR VEHICLES */}
      {isModalOpen && selectedLog && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900">
                Action Details
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false)
                  setSelectedLog(null)
                }}
                className="text-gray-400 hover:text-gray-500"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="space-y-6">
                {/* Main Action */}
                <div>
                  <p className="text-base text-gray-900 font-medium">
                    {getActionDescription(selectedLog)}
                  </p>
                </div>

                {/* Entity Details - SHOW DRIVER NAMES FOR VEHICLES */}
                <div className="bg-gray-50 p-4 rounded-md space-y-3">
                  <h3 className="text-sm font-medium text-gray-700">Details</h3>
                  
                  {selectedLog.entity === 'DRIVER' && (
                    <div className="text-sm">
                      <p><span className="font-medium">Driver:</span> {driverNames[selectedLog.entityId] || 'Unknown'}</p>
                      <p><span className="font-medium">ID:</span> <span className="font-mono text-xs">{selectedLog.entityId}</span></p>
                    </div>
                  )}
                  
                  {selectedLog.entity === 'VEHICLE' && (
                    <div className="text-sm">
                      <p><span className="font-medium">Vehicle:</span> {vehicleNames[selectedLog.entityId] || 'Unknown'}</p>
                      <p><span className="font-medium">ID:</span> <span className="font-mono text-xs">{selectedLog.entityId}</span></p>
                      
                      {/* SHOW IF THIS VEHICLE IS CURRENTLY ASSIGNED TO A DRIVER */}
                      {selectedLog.newValue?.driver && (
                        <p className="mt-2 text-purple-600">
                          <span className="font-medium">Currently assigned to:</span> {selectedLog.newValue.driver.fullName}
                        </p>
                      )}
                    </div>
                  )}
                  
                  {selectedLog.entity === 'ASSIGNMENT' && (
                    <div className="text-sm space-y-3">
                      {/* SHOW VEHICLE DETAILS WITH DRIVER NAME */}
                      {selectedLog.newValue && (
                        <>
                          <div className="bg-purple-50 p-3 rounded-md">
                            <p className="font-medium text-purple-800">Assignment Details</p>
                            <div className="mt-2 space-y-1">
                              <p><span className="font-medium">Vehicle:</span> {
                                selectedLog.newValue.vehicle ? 
                                `${selectedLog.newValue.vehicle.registrationNumber} (${selectedLog.newValue.vehicle.make || ''} ${selectedLog.newValue.vehicle.model || ''})`.trim() : 
                                'Unknown'
                              }</p>
                              <p><span className="font-medium">Assigned to Driver:</span> 
                                <span className="ml-1 font-bold text-purple-900">
                                  {selectedLog.newValue.driver?.fullName || 'Unknown'}
                                </span>
                              </p>
                              <p><span className="font-medium">Assigned By:</span> {selectedLog.newValue.assigner?.name || selectedLog.user?.name}</p>
                              <p><span className="font-medium">Assigned At:</span> {format(new Date(selectedLog.newValue.assignedAt), 'PPP p')}</p>
                            </div>
                          </div>
                        </>
                      )}
                      
                      {selectedLog.oldValue && !selectedLog.newValue && (
                        <>
                          <div className="bg-orange-50 p-3 rounded-md">
                            <p className="font-medium text-orange-800">Unassignment Details</p>
                            <div className="mt-2 space-y-1">
                              <p><span className="font-medium">Vehicle:</span> {
                                selectedLog.oldValue.vehicle ? 
                                `${selectedLog.oldValue.vehicle.registrationNumber} (${selectedLog.oldValue.vehicle.make || ''} ${selectedLog.oldValue.vehicle.model || ''})`.trim() : 
                                'Unknown'
                              }</p>
                              <p><span className="font-medium">Unassigned from Driver:</span> 
                                <span className="ml-1 font-bold text-orange-900">
                                  {selectedLog.oldValue.driver?.fullName || 'Unknown'}
                                </span>
                              </p>
                              <p><span className="font-medium">Unassigned By:</span> {selectedLog.user?.name}</p>
                              <p><span className="font-medium">Unassigned At:</span> {format(new Date(selectedLog.createdAt), 'PPP p')}</p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  
                  {/* User Info */}
                  <div className="pt-2 border-t border-gray-200">
                    <p><span className="font-medium">User:</span> {selectedLog.user?.name} ({selectedLog.user?.email})</p>
                    <p><span className="font-medium">Role:</span> {selectedLog.user?.role}</p>
                    <p><span className="font-medium">Time:</span> {format(new Date(selectedLog.createdAt), 'PPP p')}</p>
                    <p><span className="font-medium">IP Address:</span> {formatIpAddress(selectedLog.ipAddress)}</p>
                    <p><span className="font-medium">Device:</span> {formatUserAgent(selectedLog.userAgent)}</p>
                    <p><span className="font-medium">Reference ID:</span> <span className="font-mono text-xs">{selectedLog.entityId}</span></p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t flex justify-end">
              <button
                onClick={() => {
                  setIsModalOpen(false)
                  setSelectedLog(null)
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}