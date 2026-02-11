'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Receipt, DollarSign, FileText, CheckCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function ExpensesPage() {
  const [stateFilter, setStateFilter] = useState('all')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['expenses-stats'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/expenses/stats`)
      return res.json()
    }
  })

  const { data: sheetsResponse, isLoading: sheetsLoading } = useQuery({
    queryKey: ['expense-sheets', stateFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '100')
      if (stateFilter !== 'all') params.append('state', stateFilter)

      const res = await fetch(`${API_URL}/api/expenses/sheets?${params}`)
      return res.json()
    }
  })

  const { data: expensesResponse, isLoading: expensesLoading } = useQuery({
    queryKey: ['expenses', stateFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.append('limit', '200')
      if (stateFilter !== 'all') params.append('state', stateFilter)

      const res = await fetch(`${API_URL}/api/expenses?${params}`)
      return res.json()
    }
  })

  const sheets = sheetsResponse?.data || []
  const expenses = expensesResponse?.data || []

  // Group expenses by sheet
  const expensesBySheet = expenses.reduce((acc: any, exp: any) => {
    const sheetId = exp.sheet_id || 'unassigned'
    if (!acc[sheetId]) acc[sheetId] = []
    acc[sheetId].push(exp)
    return acc
  }, {})

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Receipt className="w-8 h-8 text-[#714B67]" />
          Expenses
        </h1>
        <p className="text-gray-500 mt-1">Manage employee expenses and reports</p>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('all')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Expenses</p>
              <p className="text-2xl font-bold text-[#714B67]">{stats.total_expenses}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('all')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Expense Sheets</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total_sheets}</p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('all')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Total Amount</p>
              <p className="text-2xl font-bold text-[#714B67]">
                ${(stats.total_amount / 1000).toFixed(1)}K
              </p>
            </CardContent>
          </Card>
          <Card
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStateFilter('approve')}
          >
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                ${(stats.approved_amount / 1000).toFixed(1)}K
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filter */}
      <Card>
        <CardContent className="pt-6">
          <Select value={stateFilter} onValueChange={setStateFilter}>
            <SelectTrigger className="w-full md:w-64">
              <SelectValue placeholder="Filter by state" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="submit">Submitted</SelectItem>
              <SelectItem value="approve">Approved</SelectItem>
              <SelectItem value="post">Posted</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Expense Sheets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Expense Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sheetsLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : sheets.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No expense sheets found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sheets.map((sheet: any) => (
                <div key={sheet.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{sheet.name}</h3>
                        <Badge
                          variant={sheet.state === 'done' ? 'default' : 'secondary'}
                          className={
                            sheet.state === 'approve' ? 'bg-green-600 text-white' :
                            sheet.state === 'post' ? 'bg-blue-600 text-white' :
                            sheet.state === 'done' ? 'bg-gray-600' : ''
                          }
                        >
                          {sheet.state}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{sheet.employee_name}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {sheet.expense_count} expense{sheet.expense_count !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#714B67]">
                        ${sheet.total_amount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                      {sheet.create_date && (
                        <p className="text-xs text-gray-500 mt-1">
                          {format(new Date(sheet.create_date), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Individual expenses in this sheet */}
                  {expensesBySheet[sheet.id] && expensesBySheet[sheet.id].length > 0 && (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      {expensesBySheet[sheet.id].map((expense: any) => (
                        <div key={expense.id} className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{expense.product_name}</p>
                            {expense.name && expense.name !== expense.product_name && (
                              <p className="text-xs text-gray-500">{expense.name}</p>
                            )}
                            {expense.date && (
                              <p className="text-xs text-gray-500">
                                {format(new Date(expense.date), 'MMM d, yyyy')}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[#714B67]">
                              ${expense.total_amount?.toFixed(2)}
                            </p>
                            {expense.quantity > 1 && (
                              <p className="text-xs text-gray-500">Qty: {expense.quantity}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Unassigned Expenses */}
      {expensesBySheet['unassigned'] && expensesBySheet['unassigned'].length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Unassigned Expenses ({expensesBySheet['unassigned'].length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {expensesBySheet['unassigned'].map((expense: any) => (
                <div key={expense.id} className="flex justify-between items-center p-3 border rounded">
                  <div>
                    <p className="font-medium">{expense.product_name}</p>
                    <p className="text-sm text-gray-600">{expense.employee_name}</p>
                    {expense.date && (
                      <p className="text-xs text-gray-500 mt-1">
                        {format(new Date(expense.date), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                  <p className="font-bold text-[#714B67]">
                    ${expense.total_amount?.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
