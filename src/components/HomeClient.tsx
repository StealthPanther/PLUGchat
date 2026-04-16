'use client'
import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from "motion/react"
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { routeModule } from 'next/dist/build/templates/pages'


function HomeClient({ email }: { email: string }) {

    const [loading, setLoading] = useState(false)
    const handleLogin = () => {
        setLoading(true)
        window.location.href = "/api/auth/login"
    }
    const firstLetter = email ? email[0].toUpperCase() : ""
    const [open, setOpen] = useState(false)
    const popupRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const handler = (e: MouseEvent) => {

            if (popupRef.current && !popupRef.current.contains(e.target as Node))
                setOpen(false)
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [])
    const navigate = useRouter()
    const features = [
        {
            title: "Plug & Play",
            desc: "Add the chatbot to your site with a single script tag."
        },
        {
            title: "Admin Controlled",
            desc: "You control exactly what the AI knows and answers."
        },
        {
            title: "Always Online",
            desc: "Your customers get instant support 24/7."
        }
    ]
    const handleLogOut = async () => {
        try {
            const result = await axios.get("/api/auth/logout")
            console.log("result", result)
            // navigate.push("/")
            navigate.refresh()
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <div className='relative min-h-screen bg-zinc-50 text-zinc-900 overflow-x-hidden z-0'>
            {/* Soft Aurora Background Elements */}
            <div className="absolute top-0 left-0 w-full h-[800px] overflow-hidden -z-10 pointer-events-none">
                <motion.div
                    animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-zinc-300/20 rounded-full blur-[80px] md:blur-[120px]"
                />
                <motion.div
                    animate={{ rotate: -360, scale: [1, 1.2, 1] }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[5%] -right-[10%] w-[40vw] h-[40vw] max-w-[500px] max-h-[500px] bg-zinc-200/20 rounded-full blur-[80px] md:blur-[120px]"
                />
            </div>
            <motion.div
                initial={{ y: -50 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5 }}
                className='fixed top-0 left-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-zinc-200'
            >
                <div className='max-w-7xl mx-auto px-6 h-16 flex items-center justify-between'>
                    <div className='text-lg font-semibold tracking-tight'>PLUG <span className='text-zinc-400'>chat</span></div>
                    {email ? <div className='relative' ref={popupRef}>
                        <button className='w-10 h-10 rounded-full
                  bg-black text-white
                  flex items-center justify-center
                  font-semibold
                  hover:scale-105 transition'
                            onClick={() => setOpen(!open)}
                        >{firstLetter}</button>
                        <AnimatePresence>
                            {open && (
                                <motion.div
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    className='absolute right-0 mt-3 w-44
                      bg-white rounded-xl
                      shadow-xl border border-zinc-200
                      overflow-hidden'
                                >
                                    <button className='w-full text-left px-4 py-3 text-sm hover:bg-zinc-100' onClick={() => navigate.push("/dashboard")}>Dashboard</button>
                                    <button className='block px-4 py-3 text-sm text-red-600 hover:bg-zinc-100' onClick={handleLogOut}>Logout</button>
                                </motion.div>)}
                        </AnimatePresence>



                    </div> : <button
                        className=' px-5 py-2 rounded-full
                bg-black text-white text-sm font-medium
                hover:bg-zinc-800 transition
                disabled:opacity-60
                flex items-center gap-2'
                        onClick={handleLogin}
                        disabled={loading}
                    >{loading ? "Loading..." : "Login"}
                    </button>}

                </div>
            </motion.div>
            <section className='pt-36 pb-28 px-6'>
                <div className='max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center'>
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        <motion.h1
                            className='text-4xl md:text-5xl font-semibold leading-tight flex flex-wrap'
                            initial="hidden"
                            animate="visible"
                            variants={{
                                visible: { transition: { staggerChildren: 0.08 } },
                            }}
                        >
                            {"AI Customer Support".split(" ").map((word, i) => (
                                <span key={`w1-${i}`} className="overflow-hidden inline-block mr-[0.25em] pb-2">
                                    <motion.span className="inline-block" variants={{ hidden: { y: "100%" }, visible: { y: 0, transition: { duration: 0.6, ease: [0.2, 0.65, 0.3, 0.9] } } }}>{word}</motion.span>
                                </span>
                            ))}
                            <span className="basis-full h-0"></span>
                            {"Built for Modern Websites".split(" ").map((word, i) => (
                                <span key={`w2-${i}`} className="overflow-hidden inline-block mr-[0.25em] pb-2">
                                    <motion.span className="inline-block" variants={{ hidden: { y: "100%" }, visible: { y: 0, transition: { duration: 0.6, ease: [0.2, 0.65, 0.3, 0.9] } } }}>{word}</motion.span>
                                </span>
                            ))}
                        </motion.h1>
                        <p className='mt-6 text-lg text-zinc-600 max-w-xl'>
                            Add a powerful AI chatbot to your website in minutes.
                            Let your customers get instant answers using your own business knowledge.
                        </p>
                        <div className='mt-10 flex gap-4'>

                            {email ? <button className=' px-7 py-3 rounded-xl
                    bg-black text-white font-medium
                    hover:bg-zinc-800 transition
                    disabled:opacity-60' onClick={() => navigate.push("/dashboard")}>Go to Dashboard</button> : <button className=' px-7 py-3 rounded-xl
                    bg-black text-white font-medium
                    hover:bg-zinc-800 transition
                    disabled:opacity-60'
                                onClick={handleLogin}
                            >Get Started</button>}

                            <a href='#feature' className=' px-7 py-3 rounded-xl
                  border border-zinc-300
                  text-zinc-700
                  hover:bg-zinc-100 transition'>Learn More</a>
                        </div>

                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="relative"
                    >
                        <div className='rounded-2xl bg-white shadow-2xl border border-zinc-200 p-6 '>
                            <div className='text-sm text-zinc-500 mb-3'>Live Chat Preview</div>
                            <div className='space-y-3'>
                                <div className='bg-black text-white rounded-lg px-4 py-2 text-sm ml-auto w-fit '> Do you offer cash on delivery?</div>
                                <div className='bg-zinc-100 rounded-lg px-4 py-2 text-sm w-fit '>yes,Cash On Delivery is available.</div>

                            </div>
                            <motion.div
                                animate={{ y: [0, -12, 0] }}
                                transition={{ repeat: Infinity, duration: 3 }}
                                className="absolute -bottom-6 -right-6 w-14 h-14 rounded-full bg-black text-white flex items-center justify-center shadow-xl"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                            </motion.div>
                        </div>

                    </motion.div>
                </div>
            </section>
            <section
                id='feature'
                className="bg-zinc-50 py-28 px-6 border-t border-zinc-200"
            >
                <div className='max-w-6xl mx-auto'>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: false }}
                        transition={{ duration: 0.5 }}
                        className='text-3xl font-semibold text-center'
                    >
                        Why Businesses Choose PlugChat
                    </motion.h2>

                    <div className='mt-16 grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6'>
                        {/* 1. Plug & Play (Spans 2 columns width) */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -4 }}
                            className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200 md:col-span-2 flex flex-col justify-center relative overflow-hidden group transition-all hover:shadow-md"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-linear-to-bl from-zinc-100 to-transparent rounded-full -translate-y-1/2 translate-x-1/3 group-hover:scale-110 transition-transform duration-700 pointer-events-none"></div>
                            <div className="relative z-10 max-w-md">
                                <div className="w-12 h-12 bg-zinc-100 rounded-2xl mb-6 flex items-center justify-center text-zinc-900 group-hover:rotate-6 transition-transform duration-300">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                                </div>
                                <h1 className='text-2xl font-semibold'>Plug & Play</h1>
                                <p className='mt-3 text-zinc-500 leading-relaxed'>Add the chatbot to your site with a single script tag. No complex setup, no developers needed. Just copy, paste, and let AI handle the rest.</p>
                            </div>
                        </motion.div>

                        {/* 2. Admin Controlled (Tall Column) */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -4 }}
                            className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200 md:row-span-2 flex flex-col relative overflow-hidden group transition-all hover:shadow-md"
                        >
                            <div className="w-12 h-12 bg-zinc-100 rounded-2xl mb-6 flex items-center justify-center text-zinc-900 group-hover:-rotate-6 transition-transform duration-300">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            </div>
                            <h1 className='text-2xl font-semibold'>Admin Controlled</h1>
                            <p className='mt-3 text-zinc-500 leading-relaxed'>You control exactly what the AI knows and answers. It securely uses your business context to provide accurate, reliable responses without hallucinating.</p>

                            <div className="mt-8 flex-1 flex flex-col justify-end">
                                <div className="w-full bg-zinc-50 rounded-2xl p-5 border border-zinc-200/60 shadow-inner group-hover:border-zinc-300 transition-colors">
                                    <div className="flex gap-2 mb-4">
                                        <div className="w-2.5 h-2.5 bg-zinc-300 rounded-full" />
                                        <div className="w-2.5 h-2.5 bg-zinc-300 rounded-full" />
                                        <div className="w-2.5 h-2.5 bg-zinc-300 rounded-full" />
                                    </div>
                                    <div className="h-2 w-1/2 bg-zinc-200 rounded-full mb-3"></div>
                                    <div className="h-2 w-3/4 bg-zinc-200 rounded-full"></div>
                                </div>
                            </div>
                        </motion.div>

                        {/* 3. Always Online (Dark Mode Theme Box) */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -4 }}
                            className="bg-zinc-900 rounded-3xl p-8 shadow-lg text-zinc-100 md:col-span-2 flex flex-col justify-center relative overflow-hidden group hover:shadow-xl transition-all"
                        >
                            <div className="absolute inset-0 bg-linear-to-tr from-transparent via-zinc-800/40 to-zinc-700/60 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                            <div className="relative z-10">
                                <div className="w-12 h-12 bg-zinc-800 border border-zinc-700/50 rounded-2xl mb-6 flex items-center justify-center text-zinc-300 group-hover:scale-110 transition-transform duration-300">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 10 10 0 0 0-10-10"></path><path d="M12 6a6 6 0 1 0 6 6 6 6 0 0 0-6-6"></path><path d="M12 10a2 2 0 1 0 2 2 2 2 0 0 0-2-2"></path></svg>
                                </div>
                                <h1 className='text-2xl font-semibold text-white'>Always Online 24/7</h1>
                                <p className='mt-3 text-zinc-400 max-w-md leading-relaxed'>Your customers get instant, accurate support around the clock. Never miss a lead or leave an issue unresolved due to timezone differences.</p>
                            </div>
                        </motion.div>
                    </div>


                </div>
            </section>
            <footer className='py-10 text-center text-sm text-zinc-500'>
                &copy; {new Date().getFullYear()} PlugChat. All rights reserved.
            </footer>
        </div>
    )
}

export default HomeClient
