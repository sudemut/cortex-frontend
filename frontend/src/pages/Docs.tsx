import { ExternalLink, Code, BookOpen, MessageSquare } from 'lucide-react'

const sections = [
  {
    title: 'Getting Started',
    description: 'Learn the basics of using Cortex API',
    icon: BookOpen,
    links: [
      { name: 'Quick Start Guide', href: '#', external: false },
      { name: 'Authentication', href: '#', external: false },
      { name: 'Rate Limits', href: '#', external: false }
    ]
  },
  {
    title: 'API Reference',
    description: 'Complete API documentation and examples',
    icon: Code,
    links: [
      { name: 'Search Endpoint', href: '#', external: false },
      { name: 'Validate Endpoint', href: '#', external: false },
      { name: 'Error Codes', href: '#', external: false }
    ]
  },
  {
    title: 'SDKs & Libraries',
    description: 'Official SDKs and community libraries',
    icon: ExternalLink,
    links: [
      { name: 'JavaScript SDK', href: '#', external: true },
      { name: 'Python SDK', href: '#', external: true },
      { name: 'Community Libraries', href: '#', external: true }
    ]
  },
  {
    title: 'Support',
    description: 'Get help and connect with the community',
    icon: MessageSquare,
    links: [
      { name: 'API Status', href: '#', external: false },
      { name: 'Community Forum', href: '#', external: true },
      { name: 'Contact Support', href: '#', external: false }
    ]
  }
]

export function Docs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Documentation</h1>
        <p className="text-gray-400 mt-2">
          Everything you need to integrate with Cortex API
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <div key={section.title} className="card">
              <div className="flex items-center space-x-3 mb-4">
                <Icon className="w-6 h-6 text-blue-400" />
                <h3 className="text-lg font-semibold text-white">{section.title}</h3>
              </div>
              
              <p className="text-gray-400 mb-4">{section.description}</p>
              
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a 
                      href={link.href}
                      className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <span>{link.name}</span>
                      {link.external && <ExternalLink className="w-3 h-3" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Examples</h3>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-2">Search Request</h4>
            <pre className="bg-gray-900 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
{`curl -X POST "https://api.cortex.com/search" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "artificial intelligence trends",
    "language": "en"
  }'`}
            </pre>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-2">Validate Request</h4>
            <pre className="bg-gray-900 rounded-lg p-4 text-sm text-gray-300 overflow-x-auto">
{`curl -X POST "https://api.cortex.com/validate" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com/article"
  }'`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
} 