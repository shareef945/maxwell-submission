import React from 'react'
import { Assignment } from '@/types'
import { format } from 'date-fns'

interface AssignmentListProps {
  assignments: Assignment[]
  onUnassign: (assignment: Assignment) => void
}

const AssignmentList: React.FC<AssignmentListProps> = ({
  assignments,
  onUnassign,
}) => {
  const activeAssignments = assignments.filter(a => a.status === 'ACTIVE')

  if (activeAssignments.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No active assignments</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Driver
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Vehicle
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Assigned At
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Assigned By
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {activeAssignments.map((assignment) => (
            <tr key={assignment.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {assignment.driver?.fullName}
                </div>
                <div className="text-sm text-gray-500">
                  {assignment.driver?.phoneNumber}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {assignment.vehicle?.registrationNumber}
                </div>
                <div className="text-sm text-gray-500">
                  {assignment.vehicle?.make} {assignment.vehicle?.model}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {format(new Date(assignment.assignedAt), 'MMM dd, yyyy HH:mm')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {assignment.assigner?.name}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={() => {
                    onUnassign(assignment)
                  }}
                  className="text-red-600 hover:text-red-900"
                >
                  Unassign
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AssignmentList