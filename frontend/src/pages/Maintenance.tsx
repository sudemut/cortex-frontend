import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Wrench, Clock, RefreshCw, Home } from 'lucide-react'

interface MaintenanceInfo {
  maintenance_mode: boolean
  environment: string
  app_name: string
  app_version: string
}

const Maintenance: React.FC = () => {
  const navigate = useNavigate()
  const [maintenanceInfo, setMaintenanceInfo] = useState<MaintenanceInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastCheck, setLastCheck] = useState<Date>(new Date())

  const checkMaintenanceStatus = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/v1/maintenance', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        setMaintenanceInfo(data)
        setError(null)
      } else {
        // If we can't reach the maintenance endpoint, assume service is down
        setError('Service is currently unavailable')
      }
    } catch (err) {
      setError('Unable to connect to the service')
    } finally {
      setLoading(false)
      setLastCheck(new Date())
    }
  }

  useEffect(() => {
    checkMaintenanceStatus()
    
    // Check status every 30 seconds
    const interval = setInterval(checkMaintenanceStatus, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const handleRetry = () => {
    checkMaintenanceStatus()
  }

  const handleGoHome = () => {
    navigate('/')
  }

  if (loading && !maintenanceInfo) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="w-full max-w-md bg-gray-900 border-gray-700">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-blue-400 mb-4" />
            <p className="text-sm text-gray-300">Checking service status...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-gray-900 border-gray-700">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-orange-900 rounded-full">
              <Wrench className="h-8 w-8 text-orange-400" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            We're Under Maintenance
          </CardTitle>
          <CardDescription className="text-gray-300">
            We're currently performing scheduled maintenance to improve our service
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive" className="bg-red-900 border-red-700">
              <AlertDescription className="text-red-200">{error}</AlertDescription>
            </Alert>
          )}

          {maintenanceInfo && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700">
                <span className="text-sm font-medium text-gray-200">Status:</span>
                <Badge variant={maintenanceInfo.maintenance_mode ? "destructive" : "default"}>
                  {maintenanceInfo.maintenance_mode ? "Maintenance Mode" : "Operational"}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700">
                <span className="text-sm font-medium text-gray-200">Environment:</span>
                <Badge variant="outline" className="capitalize text-gray-200 border-gray-600">
                  {maintenanceInfo.environment}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700">
                <span className="text-sm font-medium text-gray-200">Version:</span>
                <span className="text-sm text-gray-300">{maintenanceInfo.app_version}</span>
              </div>
            </div>
          )}

          <div className="bg-blue-900 border border-blue-700 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Clock className="h-5 w-5 text-blue-400 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-200">What's happening?</h4>
                <p className="text-sm text-blue-300 mt-1">
                  We're working hard to restore full service as quickly as possible. 
                  This maintenance is necessary to ensure optimal performance and security.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              onClick={handleRetry} 
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Check Status
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleGoHome}
              className="flex-1 border-gray-500 text-white hover:bg-gray-700 hover:border-gray-400 bg-transparent"
            >
              <Home className="h-4 w-4 mr-2" />
              Try Home
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-400">
              Last checked: {lastCheck.toLocaleTimeString()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Maintenance
