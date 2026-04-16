'use client'
import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from "motion/react"
import { useRouter } from 'next/navigation'
import axios from 'axios'
function DashboardClient({ ownerId }: { ownerId: string }) {
    const navigate = useRouter()
    const [businessName, setBusinessName] = useState("")
    const [supportEmail, setSupportEmail] = useState("")
    const [knowledge, setKnowledge] = useState("")
    const [botName, setBotName] = useState("AI Assistant")
    const [themeColor, setThemeColor] = useState("#000000")
    const [requireEmail, setRequireEmail] = useState(false)
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)
    const [activeTab, setActiveTab] = useState<'settings' | 'history'>('settings')
    const [chatLogs, setChatLogs] = useState<any[]>([])
    const [insightSummary, setInsightSummary] = useState("")
    const [analyzing, setAnalyzing] = useState(false)

    const handleGenerateInsights = async () => {
        setAnalyzing(true)
        try {
            const res = await axios.post('/api/insights', { ownerId })
            setInsightSummary(res.data.summary)
        } catch (error) {
            console.log("Error generating insights", error)
            setInsightSummary("Failed to analyze data. Please try again later.")
        }
        setAnalyzing(false)
    }

    const handleDeleteSession = async (sessionId: string) => {
        if (!confirm("Are you sure you want to delete this session? This cannot be undone.")) return;
        try {
            await axios.delete('/api/history', { data: { ownerId, sessionId } })
            setChatLogs((prev: any[]) => prev.filter((log: any) => log.sessionId !== sessionId))
        } catch (error) {
            console.log("Error deleting session", error)
        }
    }

    const handleSettings = async () => {
        setLoading(true)
        try {
            const result = await axios.post("/api/settings", { ownerId, businessName, supportEmail, knowledge, botName, themeColor, requireEmail })
            console.log(result.data)
            setLoading(false)
            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
        } catch (error) {
            console.log(error)
            setLoading(false)
        }
    }
    useEffect(() => {
        if (ownerId) {
            const handleGetDetails = async () => {
                try {
                    const result = await axios.post("/api/settings/get", { ownerId })
                    setBusinessName(result.data.businessName || "")
                    setSupportEmail(result.data.supportEmail || "")
                    setKnowledge(result.data.knowledge || "")
                    setBotName(result.data.botName || "AI Assistant")
                    setThemeColor(result.data.themeColor || "#000000")
                    setRequireEmail(result.data.requireEmail || false)
                } catch (error) {
                    console.log(error)
                }
            }

            const handleGetHistory = async () => {
                try {
                    const result = await axios.post("/api/history", { ownerId })
                    setChatLogs(result.data)
                } catch (error) {
                    console.log(error)
                }
            }

            handleGetDetails()
            handleGetHistory()
        }

    }, [ownerId])
    return (
        <div className='min-h-screen bg-zinc-50 text-zinc-900'>
            <motion.div
                initial={{ y: -50 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5 }}
                className='fixed top-0 left-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-zinc-200'
            >
                <div className='max-w-7xl mx-auto px-6 h-16 flex items-center justify-between'>
                    <div className='text-lg font-semibold tracking-tight' onClick={() => navigate.push("/")}>PLUG <span className='text-zinc-400'>chat</span></div>
                    <button className='px-4 py-2 rounded-lg border border-zinc-300 text-sm hover:bg-zinc-100 transition' onClick={() => navigate.push("/embed")}>Embed ChatBot</button>
                </div>
            </motion.div>

            <AnimatePresence>
                {saved && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, x: "-50%" }}
                        animate={{ opacity: 1, y: 24, x: "-50%" }}
                        exit={{ opacity: 0, y: -20, x: "-50%" }}
                        className="fixed top-0 left-1/2 z-100 flex items-center gap-2 bg-zinc-900 text-white px-5 py-3 rounded-full shadow-2xl shadow-zinc-900/20 border border-zinc-700 text-sm font-medium"
                    >
                        <span className="text-emerald-400">✓</span> Settings successfully deployed
                    </motion.div>
                )}
            </AnimatePresence>

            <div className='flex justify-center px-4 py-14 mt-20'>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className='w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-zinc-200 p-8 md:p-10'
                >
                    <div className='flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-6 border-b border-zinc-100 gap-4'>
                        <div>
                            <div className="flex items-center gap-6">
                                <h1 className='text-3xl font-semibold'>Command Center</h1>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50/50 text-emerald-700 rounded-full text-[10px] font-semibold border border-emerald-200/60 shadow-sm">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                                    System Online
                                </div>
                            </div>
                            <p className='text-zinc-500 mt-2 text-sm'> Configure your AI chatbot agent's identity and review logs</p>
                        </div>
                        <div className="flex gap-2 p-1 bg-zinc-100 rounded-xl">
                             <button
                                onClick={() => setActiveTab('settings')}
                                className={`px-5 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'settings' ? 'bg-white text-zinc-900 shadow-sm border-zinc-200' : 'text-zinc-500 hover:text-zinc-700'}`}
                             >Settings</button>
                             <button
                                onClick={() => setActiveTab('history')}
                                className={`px-5 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'history' ? 'bg-white text-zinc-900 shadow-sm border-zinc-200' : 'text-zinc-500 hover:text-zinc-700'}`}
                             >Chat History</button>
                        </div>
                    </div>

                    {activeTab === 'settings' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Left Column: Details & Save */}
                        <div className="flex flex-col justify-between">
                            <div>
                                <div className='mb-8'>
                                    <div className="flex flex-col mb-4 gap-1">
                                        <div className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">Step 1</div>
                                        <h1 className='text-lg font-semibold text-zinc-900'>Business Details</h1>
                                    </div>
                                    <div className='space-y-4'>
                                        <div>
                                            <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">Business Name</label>
                                            <input type="text" className='w-full rounded-xl border border-zinc-200 bg-zinc-50/50 shadow-inner px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all' placeholder='Acme Corp' value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">Support Email</label>
                                            <input type="text" className='w-full rounded-xl border border-zinc-200 bg-zinc-50/50 shadow-inner px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all' placeholder='support@acme.com' value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='mb-8'>
                                <div className="flex flex-col mb-4 gap-1">
                                    <div className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">Step 2</div>
                                    <h1 className='text-lg font-semibold text-zinc-900'>Widget Appearance</h1>
                                </div>
                                <div className='space-y-4'>
                                    <div>
                                        <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">Bot Name</label>
                                        <input type="text" className='w-full rounded-xl border border-zinc-200 bg-zinc-50/50 shadow-inner px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all' placeholder='AI Assistant' value={botName} onChange={(e) => setBotName(e.target.value)} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-zinc-500 mb-1.5 ml-1">Theme Color</label>
                                            <div className="flex items-center gap-3">
                                                <input type="color" className='w-12 h-12 rounded cursor-pointer border-0 p-0 shadow-sm' value={themeColor} onChange={(e) => setThemeColor(e.target.value)} />
                                                <input type="text" className='flex-1 rounded-xl border border-zinc-200 bg-zinc-50/50 shadow-inner px-4 py-3 text-sm uppercase font-mono text-zinc-600 focus:outline-none' value={themeColor} onChange={(e) => setThemeColor(e.target.value)} />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="mt-6 pt-6 border-t border-zinc-100">
                                        <label className="flex items-center gap-3 cursor-pointer select-none">
                                            <div className="relative">
                                                <input type="checkbox" className="sr-only" checked={requireEmail} onChange={(e) => setRequireEmail(e.target.checked)} />
                                                <div className={`block w-10 h-6 rounded-full transition-colors ${requireEmail ? 'bg-zinc-900' : 'bg-zinc-200'}`}></div>
                                                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${requireEmail ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-zinc-900">Lead Capture Mode</div>
                                                <div className="text-[11px] font-medium text-zinc-500 mt-0.5">Require email address before chatting</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className='pt-6 border-t border-zinc-100 mt-auto'>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    disabled={loading}
                                    onClick={handleSettings}
                                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-linear-to-r from-zinc-900 to-black text-white text-sm font-medium hover:shadow-xl hover:shadow-zinc-900/20 transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    {loading ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : "Deploy Changes"}
                                </motion.button>
                            </div>
                        </div>

                        {/* Right Column: Knowledge Base */}
                        <div className='bg-zinc-50 rounded-3xl p-6 border border-zinc-200/60 shadow-inner flex flex-col h-full'>
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex flex-col gap-1">
                                    <div className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">Step 3</div>
                                    <h1 className='text-lg font-semibold text-zinc-900'>Training Data</h1>
                                </div>
                                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-200">System Context</span>
                            </div>
                            <p className='text-[13px] text-zinc-500 mb-5'>Define rules, FAQs, and pricing here.</p>

                            <textarea
                                className='w-full flex-1 min-h-[300px] rounded-2xl border border-zinc-200 bg-white shadow-sm px-5 py-5 text-sm font-mono text-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all resize-none'
                                placeholder={`Example:\n• Refund policy: 7 days return available\n• Delivery time: 3–5 working days\n• Cash on Delivery available\n• Support hours: 9AM - 5PM`}
                                onChange={(e) => setKnowledge(e.target.value)}
                                value={knowledge}
                            />
                        </div>
                    </div>
                    ) : (
                        <div className="space-y-4 max-w-4xl mx-auto">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 border-b border-zinc-100 pb-4">
                                <h2 className="text-xl font-semibold text-zinc-900 tracking-tight">Customer Sessions</h2>
                                
                                {chatLogs.length > 0 && (
                                    <button 
                                        onClick={handleGenerateInsights}
                                        disabled={analyzing}
                                        className="mt-4 sm:mt-0 px-4 py-2 bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 text-sm font-medium rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {analyzing ? (
                                            <><div className="w-4 h-4 border-2 border-zinc-300 border-t-zinc-800 rounded-full animate-spin" /> Analyzing logs...</>
                                        ) : (
                                            <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12c-2.4 0-4.6-1-6.2-2.8C13 7.6 12 5.4 12 3c0 2.4-1 4.6-2.8 6.2C7.6 11 5.4 12 3 12c2.4 0 4.6 1 6.2 2.8C11 16.4 12 18.6 12 21c0-2.4 1-4.6 2.8-6.2C16.4 13 18.6 12 21 12z"></path></svg> View Analytics</>
                                        )}
                                    </button>
                                )}
                            </div>

                            {/* AI Insights Card */}
                            {insightSummary && (
                                <div className="mb-10 bg-white rounded-2xl border border-zinc-200 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
                                        <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-900 border border-zinc-200">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12c-2.4 0-4.6-1-6.2-2.8C13 7.6 12 5.4 12 3c0 2.4-1 4.6-2.8 6.2C7.6 11 5.4 12 3 12c2.4 0 4.6 1 6.2 2.8C11 16.4 12 18.6 12 21c0-2.4 1-4.6 2.8-6.2C16.4 13 18.6 12 21 12z"></path></svg>
                                        </div>
                                        <h3 className="text-base font-semibold text-zinc-900 tracking-tight">Executive Summary</h3>
                                    </div>
                                    <div className="text-[13px] text-zinc-600 leading-relaxed" dangerouslySetInnerHTML={{ 
                                        __html: insightSummary
                                            .replace(/\n/g, '<br/>')
                                            .replace(/\*\*(.*?)\*\*/g, '<strong className="text-zinc-900">$1</strong>')
                                            .replace(/### (.*?)(<br\/>|$)/g, '<h4 style="font-weight: 600; font-size: 14px; color: #18181b; margin-top: 24px; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em;">$1</h4>')
                                            .replace(/\* (.*?)(<br\/>|$)/g, '<div style="display: flex; gap: 8px; margin-top: 6px;"><div style="color: #a1a1aa; margin-top: 2px;">•</div><div>$1</div></div>')
                                    }} />
                                    
                                    <div className="mt-8 p-4 bg-zinc-50/80 rounded-xl border border-zinc-200 flex gap-3 text-sm text-zinc-600">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-400 mt-0.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                                        <p><strong>Action Required:</strong> Review the Knowledge Gaps above and switch to the <button onClick={() => setActiveTab('settings')} className="underline font-semibold text-zinc-900 hover:text-black hover:bg-zinc-200/50 px-1 rounded transition-colors cursor-pointer">Settings tab</button> to update your bot's training data.</p>
                                    </div>
                                </div>
                            )}

                            {chatLogs.length === 0 ? (
                                <div className="text-center py-12 text-zinc-500 bg-zinc-50 rounded-2xl border border-zinc-100">No chat history found yet. Talk to your bot first!</div>
                            ) : (
                                chatLogs.map((log: any) => (
                                    <div key={log._id} className="bg-zinc-50/80 rounded-3xl border border-zinc-200/60 p-6 shadow-sm flex flex-col mb-6">
                                        <div className="text-[11px] font-medium text-zinc-400 mb-6 px-2 tracking-wider uppercase flex justify-between border-b border-zinc-200/60 pb-3">
                                            <div className="flex items-center gap-3">
                                                <span>Session: {log.sessionId}</span>
                                                {log.customerEmail && (
                                                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-semibold normal-case">
                                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                                        {log.customerEmail}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span>{new Date(log.createdAt).toLocaleString()}</span>
                                                <button
                                                    onClick={() => handleDeleteSession(log.sessionId)}
                                                    className="text-zinc-400 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50"
                                                    title="Delete session"
                                                >
                                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-4">
                                            {log.messages && log.messages.map((msg: any, index: number) => (
                                                <div key={index} className={`text-sm px-5 py-3.5 rounded-2xl w-fit max-w-[85%] shadow-sm ${msg.role === 'user' ? 'bg-white text-zinc-800 border border-zinc-200/80 rounded-bl-sm' : 'bg-zinc-900 text-zinc-100 border border-zinc-800 ml-auto rounded-br-sm shadow-md'}`}>
                                                    <span className={`font-semibold text-[10px] uppercase tracking-wider block mb-1 ${msg.role === 'user' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                                                        {msg.role === 'user' ? 'CUSTOMER' : 'AI ASSISTANT'}
                                                    </span>
                                                    <div dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </motion.div>
            </div>

        </div>
    )
}

export default DashboardClient
