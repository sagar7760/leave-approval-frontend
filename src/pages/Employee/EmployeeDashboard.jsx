import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import apiService from '../../services/apiService'

const Dashboard = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [myLeaves, setMyLeaves] = useState([])
  const [dashboardStats, setDashboardStats] = useState({
    totalLeaveDays: 0,
    usedLeaveDays: 0,
    remainingDays: 0,
    pendingRequests: 0
  })

  // Load user's leave requests on component mount
  useEffect(() => {
    loadMyLeaves()
  }, [])

  const loadMyLeaves = async () => {
    try {
      setLoading(true)
      const leaves = await apiService.getMyLeaveRequests()
      setMyLeaves(leaves)
      
      // Calculate dashboard statistics from the leave data
      calculateDashboardStats(leaves)
    } catch (error) {
      console.error('Failed to load leave requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateDashboardStats = (leaves) => {
    const currentYear = new Date().getFullYear()
    
    // Filter leaves for current year
    const currentYearLeaves = leaves.filter(leave => {
      const startDate = new Date(leave.start_date)
      return startDate.getFullYear() === currentYear
    })
    
    // Calculate used days (approved leaves)
    const usedDays = currentYearLeaves
      .filter(leave => leave.status === 'approved')
      .reduce((total, leave) => total + (leave.days || 0), 0)
    
    // Count pending requests
    const pendingRequests = currentYearLeaves
      .filter(leave => leave.status === 'pending').length
    
    // Assume 25 total leave days per year (this could come from user profile or company policy)
    const totalLeaveDays = 25
    const remainingDays = Math.max(0, totalLeaveDays - usedDays)
    
    setDashboardStats({
      totalLeaveDays,
      usedLeaveDays: usedDays,
      remainingDays,
      pendingRequests
    })
  }

  // Calculate percentage changes for display
  const getChangePercentage = (current, previous) => {
    if (previous === 0) return current > 0 ? '+100%' : '0%'
    const change = ((current - previous) / previous) * 100
    return change >= 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`
  }

  // Mock data for dashboard - now using calculated values
  const stats = [
    { 
      name: 'Total Leave Days', 
      value: dashboardStats.totalLeaveDays.toString(), 
      change: '0%', 
      changeType: 'neutral' 
    },
    { 
      name: 'Used Leave Days', 
      value: dashboardStats.usedLeaveDays.toString(), 
      change: dashboardStats.usedLeaveDays > 0 ? `+${dashboardStats.usedLeaveDays}` : '0', 
      changeType: 'positive' 
    },
    { 
      name: 'Remaining Days', 
      value: dashboardStats.remainingDays.toString(), 
      change: `${dashboardStats.remainingDays}/${dashboardStats.totalLeaveDays}`, 
      changeType: dashboardStats.remainingDays > 10 ? 'positive' : 'negative' 
    },
    { 
      name: 'Pending Requests', 
      value: dashboardStats.pendingRequests.toString(), 
      change: dashboardStats.pendingRequests > 0 ? `${dashboardStats.pendingRequests} pending` : 'None', 
      changeType: dashboardStats.pendingRequests > 0 ? 'positive' : 'neutral' 
    },
  ]

  const getStatusBadge = (status) => {
    const statusStyles = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800'
    }
    return `px-2 py-1 rounded-full text-xs font-medium ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employee Dashboard</h1>
            <p className="mt-2 text-gray-600">Welcome back, {user?.name || user?.email || 'Employee'}</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <Link
              to="/employee/apply-leave"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Apply for Leave
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                {stat.change && (
                  <p className={`text-sm ${
                    stat.changeType === 'positive' ? 'text-green-600' : 
                    stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    {stat.change}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link
          to="/employee/apply-leave"
          className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow duration-200 border-l-4 border-indigo-500"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Apply for Leave</h3>
              <p className="text-sm text-gray-600">Submit a new leave request for approval</p>
            </div>
            <div className="ml-auto">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>

        <Link
          to="/employee/my-requests"
          className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow duration-200 border-l-4 border-green-500"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">View All Requests</h3>
              <p className="text-sm text-gray-600">See detailed view of all your leave requests</p>
            </div>
            <div className="ml-auto">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>
      </div>

      {/* Content - Recent Leave Requests */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Recent Leave Requests</h3>
            <Link
              to="/employee/my-requests"
              className="text-sm text-indigo-600 hover:text-indigo-900 font-medium"
            >
              View all →
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="px-6 py-8 text-center">
              <div className="spinner mx-auto h-8 w-8"></div>
              <p className="mt-2 text-sm text-gray-600">Loading your leave requests...</p>
            </div>
          ) : myLeaves.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="mt-2 text-sm text-gray-600">No leave requests found</p>
              <Link
                to="/employee/apply-leave"
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Submit your first leave request
              </Link>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {myLeaves.slice(0, 5).map((leave) => (
                  <tr key={leave._id || leave.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {leave.leave_type?.charAt(0).toUpperCase() + leave.leave_type?.slice(1)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {leave.start_date} to {leave.end_date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={getStatusBadge(leave.status)}>
                        {leave.status?.charAt(0).toUpperCase() + leave.status?.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {leave.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
