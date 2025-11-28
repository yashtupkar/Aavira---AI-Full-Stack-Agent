import React from 'react';
import { motion } from 'framer-motion';

const HowItWorks = () => {
  return (<>
    <section className="py-12 lg:py-24 bg-black text-white overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-green-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto max-w-7xl px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          {/* Text Content */}
          <div className="lg:w-1/2 space-y-6 lg:space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-gray-800 bg-gray-900/50 backdrop-blur-sm">
                <span className="text-gray-300 font-medium tracking-wide text-sm">
                  How Devplex AI does it
                </span>
              </div>
              
              <h2 className="text-4xl md:text-5xl lg:text-7xl mt-2 leading-[1.1] tracking-tight">
                One sentence in <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-400 to-teal-500">
                  Whole app out
                </span>
              </h2>
              
              <p className="text-gray-400 text-base md:text-lg lg:text-xl mt-6 lg:mt-8 max-w-xl leading-relaxed font-light">
                Forget endless tutorials. Skip the boilerplate. No coding required—just your imagination. 
                Type it once and get a full-stack app, backend ready, integration ready, launch button waiting.
              </p>

              <div className="mt-8 lg:mt-10 flex items-center gap-4">
                 <div className="h-px flex-1 bg-gradient-to-r from-gray-800 to-transparent"></div>
                 <span className="text-gray-600 text-sm uppercase tracking-widest">Magic</span>
              </div>
            </motion.div>
          </div>

          {/* Image Content */}
          <div className="lg:w-1/2 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative group"
            >
              {/* Glow effect behind image */}
              <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent z-10 pointer-events-none" />
                <img
                  src="/assets/retro_computer_garden.png"
                  alt="Devplex AI Workflow"
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                
                {/* Overlay UI Elements (Fake UI on top of image for depth) */}
                <div className="absolute bottom-4 left-4 right-4 lg:bottom-6 lg:left-6 lg:right-6 z-20">
                   <div className="bg-black/60 backdrop-blur-md border border-white/10 p-3 lg:p-4 rounded-xl flex items-center gap-3 lg:gap-4">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                      </div>
                      <div>
                        <div className="text-xs lg:text-sm font-medium text-white">Generating Backend...</div>
                        <div className="text-[10px] lg:text-xs text-gray-400">Database schema ready</div>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
        <section className="py-12 lg:py-24 bg-black text-white overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-green-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto max-w-7xl px-6 relative z-10">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-10 lg:gap-16">
        

          {/* Image Content */}
          <div className="lg:w-1/2 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative group"
            >
              {/* Glow effect behind image */}
              <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent z-10 pointer-events-none" />
                <img
                  src="/assets/AiLogos.png"
                  alt="Devplex AI Workflow"
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                
                {/* Overlay UI Elements (Fake UI on top of image for depth) */}
                <div className="absolute bottom-4 left-4 right-4 lg:bottom-6 lg:left-6 lg:right-6 z-20">
                   <div className="bg-black/60 backdrop-blur-md border border-white/10 p-3 lg:p-4 rounded-xl flex items-center gap-3 lg:gap-4">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                      </div>
                      <div>
                        <div className="text-xs lg:text-sm font-medium text-white">Top AI Models loading...</div>
                        <div className="text-[10px] lg:text-xs text-gray-400">Ready to use</div>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
            {/* Text Content */}
          <div className="lg:w-1/2 space-y-6 lg:space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-gray-800 bg-gray-900/50 backdrop-blur-sm">
                <span className="text-gray-300 font-medium tracking-wide text-sm">
                  Access to top AI models
                </span>
              </div>
              
              <h2 className="text-4xl md:text-5xl lg:text-7xl mt-2 leading-[1.1] tracking-tight">
                All Top Models <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
                  In One Place
                </span>
              </h2>
              
              <p className="text-gray-400 text-base md:text-lg lg:text-xl mt-6 lg:mt-8 max-w-xl leading-relaxed font-light">
                Experience the power of choice. Devplex integrates the world's most advanced AI models—including GPT-4, Claude 3.5, and Gemini Ultra. 
                Switch instantly to leverage the unique strengths of each model for your specific development needs.
              </p>

              <div className="mt-8 lg:mt-10 flex items-center gap-4">
                 <div className="h-px flex-1 bg-gradient-to-r from-gray-800 to-transparent"></div>
                 <span className="text-gray-600 text-sm uppercase tracking-widest">Intelligence</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
   

    <section className="py-12 lg:py-24 bg-black text-white overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto max-w-7xl px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          {/* Text Content */}
          <div className="lg:w-1/2 space-y-6 lg:space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-gray-800 bg-gray-900/50 backdrop-blur-sm">
                <span className="text-gray-300 font-medium tracking-wide text-sm">
                  Instant Website Cloning
                </span>
              </div>
              
              <h2 className="text-4xl md:text-5xl lg:text-7xl mt-2 leading-[1.1] tracking-tight">
                See it. Like it. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-500">
                  Clone it.
                </span>
              </h2>
              
              <p className="text-gray-400 text-base md:text-lg lg:text-xl mt-6 lg:mt-8 max-w-xl leading-relaxed font-light">
                Found a website you love? Just paste the URL. Devplex analyzes the design and structure, recreating a pixel-perfect clone that you can customize and make your own.
              </p>

              <div className="mt-8 lg:mt-10 flex items-center gap-4">
                 <div className="h-px flex-1 bg-gradient-to-r from-gray-800 to-transparent"></div>
                 <span className="text-gray-600 text-sm uppercase tracking-widest">Replication</span>
              </div>
            </motion.div>
          </div>

          {/* Image Content */}
          <div className="lg:w-1/2 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: 2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative group"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent z-10 pointer-events-none" />
                <img
                  src="/assets/ghibli_cloner.png"
                  alt="Website Cloner"
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                
                <div className="absolute bottom-4 left-4 right-4 lg:bottom-6 lg:left-6 lg:right-6 z-20">
                   <div className="bg-black/60 backdrop-blur-md border border-white/10 p-3 lg:p-4 rounded-xl flex items-center gap-3 lg:gap-4">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                      </div>
                      <div>
                        <div className="text-xs lg:text-sm font-medium text-white">Analyzing Structure...</div>
                        <div className="text-[10px] lg:text-xs text-gray-400">Cloning assets</div>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>

    <section className="py-12 lg:py-24 bg-black text-white overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-orange-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto max-w-7xl px-6 relative z-10">
        <div className="flex flex-col-reverse lg:flex-row items-center gap-10 lg:gap-16">
        
          {/* Image Content */}
          <div className="lg:w-1/2 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative group"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-yellow-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-transparent z-10 pointer-events-none" />
                <img
                  src="/assets/ghibli_chat.png"
                  alt="AI Expert Chat"
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
                
                <div className="absolute bottom-4 left-4 right-4 lg:bottom-6 lg:left-6 lg:right-6 z-20">
                   <div className="bg-black/60 backdrop-blur-md border border-white/10 p-3 lg:p-4 rounded-xl flex items-center gap-3 lg:gap-4">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                      </div>
                      <div>
                        <div className="text-xs lg:text-sm font-medium text-white">Bug Detected</div>
                        <div className="text-[10px] lg:text-xs text-gray-400">Fixing in real-time...</div>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Text Content */}
          <div className="lg:w-1/2 space-y-6 lg:space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-block mb-4 px-4 py-1.5 rounded-full border border-gray-800 bg-gray-900/50 backdrop-blur-sm">
                <span className="text-gray-300 font-medium tracking-wide text-sm">
                  24/7 AI Pair Programmer
                </span>
              </div>
              
              <h2 className="text-4xl md:text-5xl lg:text-7xl mt-2 leading-[1.1] tracking-tight">
                Never code <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-500">
                  Alone Again
                </span>
              </h2>
              
              <p className="text-gray-400 text-base md:text-lg lg:text-xl mt-6 lg:mt-8 max-w-xl leading-relaxed font-light">
                Stuck on a bug? Need to optimize a function? Our AI expert is always ready to help. Chat, debug, and refactor code in real-time with an assistant that understands your entire project context.
              </p>

              <div className="mt-8 lg:mt-10 flex items-center gap-4">
                 <div className="h-px flex-1 bg-gradient-to-r from-gray-800 to-transparent"></div>
                 <span className="text-gray-600 text-sm uppercase tracking-widest">Assistance</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
};

export default HowItWorks;
