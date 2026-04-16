'use client'
import { navigate } from 'next/dist/client/components/segment-cache/navigation'
import { useRouter } from 'next/navigation'
import React, { useState, useEffect } from 'react'
import { motion, useMotionValue, useTransform } from "motion/react"
function EmbedClient({ ownerId }: { ownerId: string }) {
    const navigate = useRouter()
    const [copied, setCopied] = useState(false)

    // 3D Tilt Logic
    const mouseX = useMotionValue(0.5);
    const mouseY = useMotionValue(0.5);
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX / window.innerWidth);
            mouseY.set(e.clientY / window.innerHeight);
        };
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX, mouseY]);
    const rotateX = useTransform(mouseY, [0, 1], [10, -10]);
    const rotateY = useTransform(mouseX, [0, 1], [-10, 10]);

    const embedCode = `<script 
    src="${process.env.NEXT_PUBLIC_APP_URL}/chatBot.js?v=2" 
    data-owner-id="${ownerId}">
</script> `
    const copyCode = () => {
        navigator.clipboard.writeText(embedCode)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }
    return (
        <div className='min-h-screen bg-zinc-50 text-zinc-900'>
            <div className='sticky top-0 z-40 bg-white border-b border-zinc-200'>
                <div className='max-w-7xl mx-auto px-6 h-16 flex items-center justify-between'>
                    <div className='text-lg font-semibold cursor-pointer' onClick={() => navigate.push("/")}>PLUG<span className='text-zinc-400'>chat</span></div>
                    <button className='px-4 py-2 rounded-lg border border-zinc-300 text-sm hover:bg-zinc-100 transition' onClick={() => navigate.push("/dashboard")}>Back to Dashboard</button>
                </div>
            </div>

            <div className='flex justify-center px-4 py-14'>
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-4xl  bg-white rounded-2xl shadow-xl p-10"
                >
                    <h1 className='text-2xl font-semibold mb-2'>Embed ChatBot</h1>
                    <p className='text-zinc-500 mb-3'   >Copy and paste this code before <code>&lt;/body&gt;</code></p>
                    <div className='relative bg-[#1e1e1e] text-zinc-300 rounded-2xl shadow-xl overflow-hidden text-sm mb-10 border border-zinc-800 border-t-zinc-700/50'>
                        {/* MacOS Window Controls */}
                        <div className="bg-[#2d2d2d] border-b border-white/5 h-12 px-4 flex items-center justify-between">
                            <div className="flex gap-1.5 w-20">
                                <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                                <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                                <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
                            </div>
                            <div className="text-xs text-zinc-400 font-sans tracking-wide">embed-script.html</div>

                            <div className="w-20 flex justify-end">
                                <button className='bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition shadow-sm border border-white/10 cursor-pointer' onClick={copyCode}>
                                    {copied ? "Copied ✓" : "Copy"}
                                </button>
                            </div>
                        </div>

                        <div className="p-5 font-mono overflow-x-auto">
                            <pre>
                                <span className="text-[#569cd6]">{"<script"}</span><br />
                                <span className="text-[#9cdcfe]">{"    src"}</span>=<span className="text-[#ce9178]">"{process.env.NEXT_PUBLIC_APP_URL}/chatBot.js?v=2"</span><br />
                                <span className="text-[#9cdcfe]">{"    data-owner-id"}</span>=<span className="text-[#ce9178]">"{ownerId}"</span><span className="text-[#569cd6]">{">"}</span><br />
                                <span className="text-[#569cd6]">{"</script>"}</span>
                            </pre>
                        </div>
                    </div>

                    <ol className='space-y-3  text-sm text-zinc-600 list-decimal list-inside'>
                        <li>Copy the embed script</li>
                        <li>Paste it before the closing body tag</li>
                        <li>Reload your website</li>
                    </ol>

                    <div className='mt-14'>
                        <h1 className='text-lg font-medium mb-2'>Live Preview</h1>
                        <p className='text-sm text-zinc-500 mb-6'>This is how the chatbot will appear on your website</p>

                        <div style={{ perspective: 1000 }}>
                            <motion.div
                                style={{ rotateX, rotateY }}
                                className='rounded-xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-300/50 overflow-hidden transform-gpu'
                            >
                                <div className='flex items-center gap-2 px-4 h-10 bg-zinc-100 border-b border-zinc-200'>
                                    <span className='w-3 h-3 rounded-full bg-red-400' />
                                    <span className='w-3 h-3 rounded-full bg-yellow-400' />
                                    <span className='w-3 h-3 rounded-full bg-green-400' />
                                    <span className='ml-4 px-20 py-1 bg-white rounded-md shadow-sm text-xs text-zinc-500 mx-auto border border-zinc-200'>Your-website.com</span>
                                </div>
                                <div className='relative h-64 sm:h-[400px] p-6 text-zinc-400 text-sm bg-zinc-50/50'>

                                    {/* Mock Web Content Lines */}
                                    <div className="w-1/3 h-6 bg-zinc-200 rounded-md mb-6"></div>
                                    <div className="space-y-3">
                                        <div className="w-full h-3 bg-zinc-200 rounded-md"></div>
                                        <div className="w-5/6 h-3 bg-zinc-200 rounded-md"></div>
                                        <div className="w-4/6 h-3 bg-zinc-200 rounded-md"></div>
                                    </div>

                                    <div className='absolute bottom-24 right-6 w-72 bg-white rounded-2xl shadow-xl border border-zinc-200 overflow-hidden'>
                                        <div className='bg-black text-white text-xs px-4 py-3 flex justify-between items-center font-medium'>
                                            <span>AI Support Assistant</span>
                                            <span className='cursor-pointer hover:text-zinc-300'>✕</span>
                                        </div>

                                        <div className='p-4 space-y-3 bg-zinc-50'>
                                            <div className='bg-zinc-200 text-zinc-800 text-xs px-3 py-2.5 rounded-xl rounded-tl-sm w-fit shadow-sm'>hi! how can I help you today?</div>
                                            <div className='bg-black text-white text-xs px-3 py-2.5 rounded-xl rounded-tr-sm ml-auto w-fit shadow-md'>what is the return policy?</div>
                                        </div>
                                    </div>

                                    <div
                                        className="
                                        absolute bottom-6 right-6
                                        w-14 h-14 rounded-full
                                        bg-black text-white
                                        flex items-center justify-center
                                        shadow-[0_8px_30px_rgb(0,0,0,0.3)]
                                        cursor-pointer hover:scale-[1.02] transition-transform
                                        "
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                    </div>




                </motion.div>
            </div>


        </div>
    )
}

export default EmbedClient
