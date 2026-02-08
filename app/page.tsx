'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  Loader2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Clock,
  Terminal,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react'

// Agent IDs
const RESEARCH_COORDINATOR_ID = '69883e4889344c837456bfb4'

// TypeScript interfaces from actual agent responses
interface ToolDiscovered {
  name: string
  category: string
  features: string[]
  release_notes: string
  documentation_links: string[]
  release_date: string
  key_highlights: string[]
}

interface ToolAnalyzed {
  tool_name: string
  test_scenarios: string[]
  capabilities_evaluation: string
  strengths: string[]
  limitations: string[]
  pros: string[]
  cons: string[]
  use_cases: string[]
  overall_assessment: string
}

interface DocumentationResource {
  title: string
  url: string
  description: string
}

interface ResearchResult {
  research_topic: string
  workflow_steps_completed: string[]
  tech_discovery_summary: string
  test_analysis_summary: string
  documentation_summary: string
  final_deliverables: {
    tools_researched: number
    youtube_description_ready: boolean
    documentation_links: string[]
  }
  next_actions: string[]
  // Extended data from individual agents
  tools_discovered?: ToolDiscovered[]
  tools_analyzed?: ToolAnalyzed[]
  youtube_description?: string
  documentation_sections?: {
    overview: string
    tools_covered: string[]
    resources: DocumentationResource[]
    timestamp_placeholders: string[]
  }
}

interface ResearchSession {
  id: string
  topic: string
  timestamp: string
  result: ResearchResult
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<string>('')
  const [result, setResult] = useState<ResearchResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<ResearchSession[]>([])
  const [expandedSections, setExpandedSections] = useState({
    discovery: true,
    analysis: true,
    documentation: true
  })
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({})

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('research_history')
    if (saved) {
      try {
        setHistory(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to load history', e)
      }
    }
  }, [])

  // Save history to localStorage
  const saveToHistory = (newResult: ResearchResult) => {
    const session: ResearchSession = {
      id: Date.now().toString(),
      topic,
      timestamp: new Date().toISOString(),
      result: newResult
    }
    const newHistory = [session, ...history].slice(0, 10) // Keep last 10
    setHistory(newHistory)
    localStorage.setItem('research_history', JSON.stringify(newHistory))
  }

  // Start research
  const handleStartResearch = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)
    setCurrentPhase('Initializing research...')

    try {
      // Phase 1: Coordinating
      setCurrentPhase('Coordinating research workflow...')

      const response = await callAIAgent(
        `Research the following tech topic comprehensively: ${topic}. Provide detailed discoveries, analysis, and YouTube-ready documentation.`,
        RESEARCH_COORDINATOR_ID
      )

      if (response.success && response.response.status === 'success') {
        const researchResult = response.response.result as ResearchResult
        setResult(researchResult)
        saveToHistory(researchResult)
        setCurrentPhase('Research complete!')
      } else {
        setError(response.error || response.response.message || 'Research failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred')
    } finally {
      setLoading(false)
      setCurrentPhase('')
    }
  }

  // Toggle section expansion
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  // Copy to clipboard
  const handleCopy = async (text: string, id: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedStates(prev => ({ ...prev, [id]: true }))
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [id]: false }))
      }, 2000)
    }
  }

  // Download as markdown
  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Load session from history
  const loadSession = (session: ResearchSession) => {
    setTopic(session.topic)
    setResult(session.result)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-background dark">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Terminal className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">TechBot Research Studio</h1>
              <p className="text-sm text-muted-foreground">AI-powered tech research & YouTube documentation generator</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-4">
          {/* Sidebar - History */}
          <aside className="col-span-12 lg:col-span-3">
            <Card className="border-border bg-sidebar">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Research History
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No research sessions yet</p>
                ) : (
                  history.map((session) => (
                    <button
                      key={session.id}
                      onClick={() => loadSession(session)}
                      className="w-full text-left p-2 bg-sidebar-accent hover:bg-sidebar-primary/10 border border-sidebar-border transition-colors"
                    >
                      <p className="text-sm font-medium text-sidebar-foreground truncate">
                        {session.topic}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(session.timestamp).toLocaleDateString()}
                      </p>
                    </button>
                  ))
                )}
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="col-span-12 lg:col-span-9 space-y-4">
            {/* Research Input Card */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-primary" />
                  Start Research
                </CardTitle>
                <CardDescription>
                  Enter a bot name, tech tool, or topic to generate comprehensive research with YouTube-ready documentation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter bot name, tech tool, or topic..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !loading && handleStartResearch()}
                    disabled={loading}
                    className="flex-1 bg-input border-border font-mono"
                  />
                  <Button
                    onClick={handleStartResearch}
                    disabled={loading || !topic.trim()}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Researching...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Start Research
                      </>
                    )}
                  </Button>
                </div>

                {/* Phase indicator */}
                {loading && currentPhase && (
                  <div className="mt-3 p-3 bg-muted border border-border">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-accent" />
                      <span className="text-sm font-mono text-muted-foreground">{currentPhase}</span>
                    </div>
                  </div>
                )}

                {/* Error display */}
                {error && (
                  <div className="mt-3 p-3 bg-destructive/10 border border-destructive">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-destructive" />
                      <span className="text-sm text-destructive">{error}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Results Panel */}
            {result && (
              <>
                {/* Overview Card */}
                <Card className="border-border bg-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Research Complete: {result.research_topic}
                    </CardTitle>
                    <CardDescription>
                      {result.workflow_steps_completed.length} workflow steps completed
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {result.workflow_steps_completed.map((step, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-secondary border-border">
                          {step}
                        </Badge>
                      ))}
                    </div>
                    {result.final_deliverables && (
                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div className="p-3 bg-muted border border-border">
                          <p className="text-xs text-muted-foreground">Tools Researched</p>
                          <p className="text-2xl font-bold text-accent">{result.final_deliverables.tools_researched}</p>
                        </div>
                        <div className="p-3 bg-muted border border-border">
                          <p className="text-xs text-muted-foreground">YouTube Ready</p>
                          <p className="text-2xl font-bold text-accent">
                            {result.final_deliverables.youtube_description_ready ? 'Yes' : 'No'}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Discovery Section */}
                <Card className="border-border">
                  <CardHeader
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('discovery')}
                  >
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-chart-3" />
                        Tech Discoveries
                      </span>
                      {expandedSections.discovery ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </CardTitle>
                  </CardHeader>
                  {expandedSections.discovery && (
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-muted border border-border">
                        <p className="text-sm font-mono text-foreground">{result.tech_discovery_summary}</p>
                      </div>

                      {/* Tool cards */}
                      {result.tools_discovered && result.tools_discovered.length > 0 && (
                        <div className="grid gap-3">
                          {result.tools_discovered.map((tool, idx) => (
                            <div key={idx} className="p-4 bg-card border border-border">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-bold text-lg text-foreground">{tool.name}</h4>
                                  <Badge variant="outline" className="mt-1 text-xs border-chart-1 text-chart-1">
                                    {tool.category}
                                  </Badge>
                                </div>
                                <span className="text-xs text-muted-foreground">{tool.release_date}</span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3">{tool.release_notes}</p>

                              {/* Features */}
                              <div className="mb-3">
                                <p className="text-xs font-bold text-accent mb-1">Features:</p>
                                <ul className="list-disc list-inside space-y-1">
                                  {tool.features.map((feature, fIdx) => (
                                    <li key={fIdx} className="text-sm text-foreground font-mono">{feature}</li>
                                  ))}
                                </ul>
                              </div>

                              {/* Links */}
                              <div className="flex flex-wrap gap-2">
                                {tool.documentation_links.map((link, lIdx) => (
                                  <a
                                    key={lIdx}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 font-mono"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                    {new URL(link).hostname}
                                  </a>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Documentation links */}
                      {result.final_deliverables?.documentation_links && (
                        <div className="mt-4">
                          <p className="text-sm font-bold text-accent mb-2">Documentation Resources:</p>
                          <div className="flex flex-wrap gap-2">
                            {result.final_deliverables.documentation_links.map((link, idx) => (
                              <a
                                key={idx}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 font-mono bg-muted px-2 py-1 border border-border"
                              >
                                <ExternalLink className="w-3 h-3" />
                                {new URL(link).hostname}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>

                {/* Test Analysis Section */}
                <Card className="border-border">
                  <CardHeader
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('analysis')}
                  >
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-chart-2" />
                        Test Analysis & Evaluation
                      </span>
                      {expandedSections.analysis ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </CardTitle>
                  </CardHeader>
                  {expandedSections.analysis && (
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-muted border border-border">
                        <p className="text-sm font-mono text-foreground">{result.test_analysis_summary}</p>
                      </div>

                      {/* Tool analysis cards */}
                      {result.tools_analyzed && result.tools_analyzed.length > 0 && (
                        <div className="space-y-4">
                          {result.tools_analyzed.map((tool, idx) => (
                            <div key={idx} className="p-4 bg-card border border-border">
                              <h4 className="font-bold text-lg text-foreground mb-3">{tool.tool_name}</h4>

                              <div className="space-y-3">
                                {/* Capabilities */}
                                <div>
                                  <p className="text-xs font-bold text-accent mb-1">Capabilities:</p>
                                  <p className="text-sm text-foreground">{tool.capabilities_evaluation}</p>
                                </div>

                                {/* Pros & Cons */}
                                <div className="grid md:grid-cols-2 gap-3">
                                  <div>
                                    <p className="text-xs font-bold text-chart-1 mb-2">Pros:</p>
                                    <div className="space-y-1">
                                      {tool.pros.slice(0, 3).map((pro, pIdx) => (
                                        <div key={pIdx} className="flex items-start gap-2">
                                          <CheckCircle2 className="w-3 h-3 text-chart-1 mt-0.5 flex-shrink-0" />
                                          <span className="text-xs text-foreground">{pro}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-chart-2 mb-2">Cons:</p>
                                    <div className="space-y-1">
                                      {tool.cons.slice(0, 3).map((con, cIdx) => (
                                        <div key={cIdx} className="flex items-start gap-2">
                                          <XCircle className="w-3 h-3 text-chart-2 mt-0.5 flex-shrink-0" />
                                          <span className="text-xs text-foreground">{con}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                {/* Use Cases */}
                                <div>
                                  <p className="text-xs font-bold text-accent mb-1">Use Cases:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {tool.use_cases.slice(0, 4).map((useCase, uIdx) => (
                                      <Badge key={uIdx} variant="secondary" className="text-xs bg-secondary/50 border-border">
                                        {useCase}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>

                                {/* Overall Assessment */}
                                <div className="p-2 bg-muted/50 border-l-2 border-accent">
                                  <p className="text-xs font-bold text-accent mb-1">Assessment:</p>
                                  <p className="text-xs text-foreground italic">{tool.overall_assessment}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>

                {/* Documentation Section */}
                <Card className="border-border">
                  <CardHeader
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('documentation')}
                  >
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-chart-4" />
                        YouTube Documentation
                      </span>
                      {expandedSections.documentation ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </CardTitle>
                  </CardHeader>
                  {expandedSections.documentation && (
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-muted border border-border">
                        <p className="text-sm font-mono text-foreground">{result.documentation_summary}</p>
                      </div>

                      {/* YouTube Description */}
                      {result.youtube_description && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-accent">YouTube Description (Copy-Ready):</p>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCopy(result.youtube_description!, 'yt-desc')}
                                className="border-border"
                              >
                                {copiedStates['yt-desc'] ? (
                                  <>
                                    <CheckCircle2 className="w-3 h-3 mr-1 text-accent" />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 mr-1" />
                                    Copy
                                  </>
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(result.youtube_description!, `${topic.replace(/\s+/g, '_')}_description.md`)}
                                className="border-border"
                              >
                                <Download className="w-3 h-3 mr-1" />
                                Download
                              </Button>
                            </div>
                          </div>
                          <pre className="p-4 bg-card border border-border text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap">
{result.youtube_description}
                          </pre>
                        </div>
                      )}

                      {/* Next Actions */}
                      {result.next_actions && result.next_actions.length > 0 && (
                        <div>
                          <p className="text-sm font-bold text-accent mb-2">Next Actions:</p>
                          <ul className="space-y-1">
                            {result.next_actions.map((action, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-primary font-mono text-sm">→</span>
                                <span className="text-sm text-foreground">{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
