import React from 'react'
import Layout from '@/components/common/Layout'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import { useDashboard } from '@/hooks/useDashboard'
import { format } from 'date-fns'

export default function Dashboard() {
  const { stats, recentAssignments, loading } = useDashboard()

  const StatCard = ({ title, value, icon, color, link }: any) => (
    <Link href={link} className="block">
      <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <span className="text-xl">{icon}</span>
          </div>
        </div>
      </div>
    </Link>
  )

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Welcome back! Here's an overview of your fleet.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Drivers"
            value={stats.totalDrivers}
            icon="👥"
            color="bg-blue-100"
            link="/drivers"
          />
          <StatCard
            title="Active Drivers"
            value={stats.activeDrivers}
            icon="✅"
            color="bg-green-100"
            link="/drivers"
          />
          <StatCard
            title="Total Vehicles"
            value={stats.totalVehicles}
            icon="🚛"
            color="bg-purple-100"
            link="/vehicles"
          />
          <StatCard
            title="Assigned Vehicles"
            value={stats.assignedVehicles}
            icon="🔒"
            color="bg-yellow-100"
            link="/assignments"
          />
          <StatCard
            title="Available Vehicles"
            value={stats.availableVehicles}
            icon="🔓"
            color="bg-green-100"
            link="/vehicles"
          />
          <StatCard
            title="Active Assignments"
            value={stats.activeAssignments}
            icon="📋"
            color="bg-indigo-100"
            link="/assignments"
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">Recent Assignments</h2>
              <Link href="/assignments" className="text-sm text-blue-600 hover:text-blue-800">
                View all
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentAssignments.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No recent assignments
              </p>
            ) : (
              <div className="space-y-4">
                {recentAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">
                            {assignment.driver?.fullName?.charAt(0)}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {assignment.driver?.fullName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {assignment.vehicle?.registrationNumber}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {format(new Date(assignment.assignedAt), 'MMM dd, HH:mm')}
                      </p>
                      <p className="text-xs text-gray-400">
                        by {assignment.assigner?.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/drivers"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <span className="text-xl">➕</span>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Add Driver</h3>
                <p className="text-sm text-gray-500">Register a new driver</p>
              </div>
            </div>
          </Link>

          <Link
            href="/vehicles"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-full">
                <span className="text-xl">🚛</span>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Add Vehicle</h3>
                <p className="text-sm text-gray-500">Add a new vehicle</p>
              </div>
            </div>
          </Link>

          <Link
            href="/assignments"
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <span className="text-xl">📋</span>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900">Assign Vehicle</h3>
                <p className="text-sm text-gray-500">Assign vehicle to driver</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </Layout>
  )
}