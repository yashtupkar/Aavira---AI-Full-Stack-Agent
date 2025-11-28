import React from "react";
import { motion } from "framer-motion";
import { FaDiscord, FaLinkedin, FaTwitter, FaGithub, FaHeart } from "react-icons/fa";

const testimonials = [
  {
    content:
      "I've been using Devplex since day one. By the looks of it, this could be the next big thing. I'm very impressed by the presentation, onboarding, and mostly the phenomenal output.",
    author: "Stri-len",
    role: "Product Manager",
    avatar: "/assets/avatar4.png",
    icon: <FaDiscord />,
  },
  {
    content:
      "We had a web design ready for months but deployment was dragging. We tried Devplex recently, and it honestly blew our minds. It has opened up so many new doors.",
    author: "Kshitij Mishra",
    role: "GTM Engineer | AI Sales Systems",
    avatar: "/assets/avatar3.png",
    icon: <FaLinkedin />,
  },
  {
    content:
      "Devplex saved me more time in 10 minutes than my last 3 frameworks combined. Big respect for what you built!",
    author: "CaptainDev",
    role: "Senior Developer",
    avatar: "/assets/avatar2.png",
    icon: <FaDiscord />,
  },
  {
    content:
      "I just one shotted a full stack app and I can't put into words how much better it is than any other tool. No question why I ended up here.",
    author: "Mia W.",
    role: "@miatrx",
    avatar: "/assets/avatar1.png",
    icon: <FaTwitter />,
  },
  {
    content:
      "I can't imagine in just 1 simple sentence it will generate me an awesome website or an app. The most amazing part here is the psychology of a landing page that sells.",
    author: "Sean Louis Chioco",
    role: "Frontend Dev",
    avatar: "/assets/avatar4.png",
    icon: <FaDiscord />,
  },
  {
    content:
      "For me this is the best Nocode AI Builder I have ever used. I built 2 finished apps with it. A user has everything he needs to launch the project.",
    author: "NoCode AI Builders",
    role: "@NoCodeAIBuilders",
    avatar: "/assets/avatar3.png",
    icon: <FaGithub />,
  },
];

const TestimonialCard = ({ data }) => (
  <div className="w-[300px] md:w-[450px] flex-shrink-0 bg-white/4 backdrop-blur-lg border border-sky-500/20 p-4 md:p-6 rounded-xl mx-3 md:mx-6 flex flex-col justify-between h-[220px] md:h-[250px] hover:bg-[#1e3a8a]/60 hover:border-sky-400/50 hover:shadow-sky-500/20 transition-all duration-500 shadow-xl group relative overflow-hidden">
    {/* Creative gradient blob on hover */}
    <div className="absolute -top-20 -right-20 w-40 h-40 bg-sky-500/20 rounded-full blur-3xl group-hover:bg-sky-400/30 transition-all duration-500"></div>
    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl group-hover:bg-purple-400/30 transition-all duration-500"></div>

    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4 md:mb-6">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-sky-400/50 group-hover:border-sky-400 transition-colors duration-300">
            <img
              src={data.avatar}
              alt={data.author}
              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          <div>
            <h3 className="text-white font-bold text-base md:text-lg tracking-wide group-hover:text-sky-200 transition-colors">{data.author}</h3>
            <p className="text-sky-300/80 text-xs md:text-sm font-medium">{data.role}</p>
          </div>
        </div>
        <div className="text-white/60 text-lg md:text-2xl bg-white/5 p-2 md:p-3 rounded-xl group-hover:bg-white/10 group-hover:text-white transition-all duration-300">
          {data.icon}
        </div>
      </div>
      <p className="text-sky-100/90 text-sm md:text-base leading-relaxed font-light line-clamp-4 italic">
        "{data.content}"
      </p>
    </div>
  </div>
);

function Testimonials() {
  const firstRow = testimonials;
  const secondRow = [...testimonials].reverse();

  return (
    <div
      className="relative py-12 md:py-24 overflow-hidden bg-cover bg-center min-h-screen flex flex-col justify-center"
      style={{ backgroundImage: "url('/assets/hero-bg3.png')" }}
    >
      <div className="absolute inset-0 bg-[#0f172a]/80"></div>
      
      {/* Creative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[20%] w-72 h-72 bg-purple-600/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[20%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 mb-8 md:mb-14 text-center">
     
        
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-3xl md:text-5xl font-bold text-white mb-4 md:mb-8 tracking-tight"
        >
          Developer Love's Devplex
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base md:text-xl text-sky-100/80 max-w-3xl mx-auto leading-relaxed"
        >
          Join <span className="text-white font-semibold">100+ developers</span> building the future. 
          From side projects to enterprise apps, see why developers choose us.
        </motion.p>
      </div>

      {/* Marquee Container 1 - Left to Right */}
      <div className="relative z-10 w-full overflow-hidden py-4 md:py-6 mb-4 md:mb-8">
        <div className="flex w-max">
          <motion.div
            className="flex"
            animate={{ x: ["0%", "-50%"] }}
            transition={{
              repeat: Infinity,
              ease: "linear",
              duration: 80,
            }}
          >
            {[...firstRow, ...firstRow, ...firstRow, ...firstRow].map((t, i) => (
              <TestimonialCard key={`row1-${i}`} data={t} />
            ))}
          </motion.div>
        </div>
      </div>

      {/* Marquee Container 2 - Right to Left */}
      <div className="relative z-10 w-full overflow-hidden py-4 md:py-6">
        <div className="flex w-max">
          <motion.div
            className="flex"
            animate={{ x: ["-50%", "0%"] }}
            transition={{
              repeat: Infinity,
              ease: "linear",
              duration: 80,
            }}
          >
            {[...secondRow, ...secondRow, ...secondRow, ...secondRow].map((t, i) => (
              <TestimonialCard key={`row2-${i}`} data={t} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Testimonials;