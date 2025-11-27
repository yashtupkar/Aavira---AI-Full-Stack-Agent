import React from 'react';
import { motion } from 'framer-motion';

const HowItWorks = () => {
  return (
    <section className="py-24 bg-black text-white overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-green-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto w-7xl px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Text Content */}
          <div className="lg:w-1/2 space-y-8">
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
              
              <h2 className="text-5xl md:text-7xl  mt-2 leading-[1.1] tracking-tight">
                One sentence in <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-400 to-teal-500">
                  Whole app out
                </span>
              </h2>
              
              <p className="text-gray-400 text-lg md:text-xl mt-8 max-w-xl leading-relaxed font-light">
                Forget endless tutorials. Skip the boilerplate. No coding required—just your imagination. 
                Type it once and get a full-stack app, backend ready, integration ready, launch button waiting.
              </p>

              <div className="mt-10 flex items-center gap-4">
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
                <div className="absolute bottom-6 left-6 right-6 z-20">
                   <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-xl flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">Generating Backend...</div>
                        <div className="text-xs text-gray-400">Database schema ready</div>
                      </div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
