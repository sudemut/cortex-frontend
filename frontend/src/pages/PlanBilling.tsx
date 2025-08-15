import { CheckCircle, ExternalLink, Calendar, Zap } from 'lucide-react'

const plans = [
  {
    name: 'Starter',
    price: '$0',
    period: '/month',
    features: [
      '1,000 queries/month',
      'Basic support',
      'Community access'
    ],
    button: 'Downgrade',
    buttonType: 'success',
    popular: false
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/month',
    features: [
      '10,000 queries/month',
      'Priority support',
      'Advanced analytics',
      'Custom integrations'
    ],
    button: 'Current Plan',
    buttonType: 'disabled',
    popular: true
  },
  {
    name: 'Enterprise',
    price: '$199',
    period: '/month',
    features: [
      '100,000 queries/month',
      '24/7 dedicated support',
      'SLA guarantees',
      'Custom deployment',
      'Team management'
    ],
    button: 'Upgrade',
    buttonType: 'success',
    popular: false
  }
]

const invoices = [
  {
    date: 'June 1, 2024',
    invoice: 'INV-001',
    amount: '$49.00',
    status: 'Paid'
  },
  {
    date: 'May 1, 2024',
    invoice: 'INV-002',
    amount: '$49.00',
    status: 'Paid'
  },
  {
    date: 'April 1, 2024',
    invoice: 'INV-003',
    amount: '$49.00',
    status: 'Paid'
  }
]

export function PlanBilling() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Plan & Billing</h1>
        <p className="text-gray-400 mt-2">
          Manage your subscription and billing information
        </p>
      </div>

      {/* Current Plan */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-4">
          <Zap className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Current Plan</h3>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                Pro
              </span>
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium ml-2">
                Active
              </span>
            </div>
            <div>
              <span className="text-3xl font-bold text-white">$49</span>
              <span className="text-gray-400">/month</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-400">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Next billing: July 1, 2025</span>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-gray-400">Monthly Usage</p>
            <p className="text-lg font-semibold text-white">1,532 / 10,000</p>
            <p className="text-sm text-gray-400">15.3% used this billing cycle</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 mt-6">
          <button className="btn-primary flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Manage Subscription</span>
          </button>
          <button className="btn-secondary flex items-center space-x-2">
            <ExternalLink className="w-4 h-4" />
            <span>View Invoices</span>
          </button>
        </div>
      </div>

      {/* Available Plans */}
      <div>
        <h3 className="text-2xl font-bold text-white mb-6">Available Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.name} className={`card ${plan.popular ? 'ring-2 ring-blue-500' : ''}`}>
              {plan.popular && (
                <div className="bg-blue-500 text-white text-xs font-medium px-3 py-1 rounded-full w-fit mb-4">
                  Most Popular
                </div>
              )}
              
              <h4 className="text-xl font-semibold text-white mb-2">{plan.name}</h4>
              <div className="mb-4">
                <span className="text-3xl font-bold text-white">{plan.price}</span>
                <span className="text-gray-400">{plan.period}</span>
              </div>
              
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button 
                className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
                  plan.buttonType === 'success' 
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : plan.buttonType === 'disabled'
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
                disabled={plan.buttonType === 'disabled'}
              >
                {plan.button}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Invoices</h3>
        <p className="text-sm text-gray-400 mb-6">
          Your billing history and payment records
        </p>
        
        <div className="space-y-4">
          {invoices.map((invoice, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-700 last:border-b-0">
              <div className="flex items-center space-x-4">
                <span className="text-gray-400">{invoice.date}</span>
                <span className="text-white">{invoice.invoice}</span>
                <span className="text-white font-semibold">{invoice.amount}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                  {invoice.status}
                </span>
                <button className="text-gray-400 hover:text-white">
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 