import React from "react";
import { motion } from "framer-motion";
import { Code2, Layout, Palette, ArrowRight } from "lucide-react";

const items = [
  {
    id: 1,
    title: "Build responsive websites with modern UI/UX",
    icon: <Layout className="text-blue-500 w-6 h-6" />,
  },
  {
    id: 2,
    title: "Full-stack development using MERN stack",
    icon: <Code2 className="text-green-500 w-6 h-6" />,
  },
  {
    id: 3,
    title: "Creative and scalable web designs",
    icon: <Palette className="text-pink-500 w-6 h-6" />,
  },
];

const Card = ({ icon, title }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-between px-4 py-3 rounded-xl shadow-md 
      bg-white dark:bg-gray-900 border border-zinc-300 dark:border-zinc-700 text-gray-800 dark:text-gray-100 cursor-pointer 
      hover:shadow-lg w-full"
    >
      <div className="flex items-center gap-3">
        {icon}
        <p className="text-xs md:text-sm truncate max-w-[150px] md:max-w-[230px]">
          {title}
        </p>
      </div>
      <ArrowRight className="w-4 h-4 text-gray-500 dark:text-gray-300" />
    </motion.div>
  );
};

export default function PromptPresets() {
  return (
    <div className="max-w-3xl w-full p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* First two items in a 2-column layout on mobile */}
        <div className="grid grid-cols-2 gap-4 md:col-span-2 md:grid-cols-2">
          {items.slice(0, 2).map((item) => (
            <Card key={item.id} {...item} />
          ))}
        </div>

        {/* Third item spanning full width on mobile, normal on desktop */}
        <div className="md:col-span-1">
          <Card {...items[2]} />
        </div>
      </div>
    </div>
  );
}
