import React from 'react'
import { FaCrown } from 'react-icons/fa6'
import { useNavigate } from 'react-router-dom';

const UpgradePremiumbtn = () => {
    const navigate = useNavigate();

  return (
      <button onClick={() => {
          navigate("/pricing")
    }} className="hidden relative py-2 px-3 rounded-full w-fit text-sm bg-gray-100 text-gray-800 dark:bg-gray-800 group transition-all duration-300 ease-in-out transform cursor-pointer hover:scale-102 md:flex gap-2 items-center hover:bg-gradient-to-r from-green-500 to-blue-500 hover:text-white dark:text-white group">
      <span className="text-yellow-400 group group-hover:absolute -top-2 -left-1 group-hover:-rotate-20">
        <FaCrown size={18} />
      </span>
      Upgrade
    </button>
  );
}

export default UpgradePremiumbtn