import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// 本地图片资源
import bgImage from "../../../src/assets/bg.jpg";
import recycleIcon from "../../../src/assets/recycle.png";
import kitchenIcon from "../../../src/assets/kitchen.png";
import harmfulIcon from "../../../src/assets/harmful.png";
import otherIcon from "../../../src/assets/other.png";

export default function HomePage() {
  return (
    <div className="min-h-screen w-screen flex flex-col bg-gray-100">
      <section
        id="home"
        className="h-screen w-screen flex items-center justify-center text-center text-white relative"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>

        <div className="relative z-10 max-w-2xl px-4">
          <motion.h2
            className="text-5xl md:text-6xl font-extrabold mb-6 drop-shadow-lg"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
          >
            让垃圾分类更智能
          </motion.h2>
          <p className="text-lg md:text-2xl mb-8 font-light drop-shadow">
            AI 驱动的垃圾识别与分类助手
          </p>

          <div className="flex justify-center space-x-6">
            <Link
              to="/login"
              className="bg-green-500 hover:bg-green-600 transition px-8 py-3 rounded-full text-lg font-medium shadow-lg"
            >
              登录
            </Link>
            <Link
              to="/register"
              className="bg-yellow-500 hover:bg-yellow-600 transition px-8 py-3 rounded-full text-lg font-medium shadow-lg"
            >
              注册
            </Link>
          </div>
        </div>
      </section>

      <section id="categories" className="py-20 container mx-auto px-6">
        <h3 className="text-3xl font-bold text-center mb-12">垃圾分类指南</h3>
        <div className="grid md:grid-cols-4 gap-8">
          <motion.div whileHover={{ scale: 1.05 }} className="bg-white shadow-xl rounded-2xl p-6 text-center">
            <img src={recycleIcon} alt="可回收物" className="w-20 mx-auto mb-4" />
            <h4 className="text-xl font-semibold">可回收物</h4>
            <p className="text-gray-600 mt-2">纸张、塑料、玻璃、金属等可再生利用的垃圾。</p>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} className="bg-white shadow-xl rounded-2xl p-6 text-center">
            <img src={kitchenIcon} alt="厨余垃圾" className="w-20 mx-auto mb-4" />
            <h4 className="text-xl font-semibold">厨余垃圾</h4>
            <p className="text-gray-600 mt-2">剩菜剩饭、果皮、菜叶等易腐垃圾。</p>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} className="bg-white shadow-xl rounded-2xl p-6 text-center">
            <img src={harmfulIcon} alt="有害垃圾" className="w-20 mx-auto mb-4" />
            <h4 className="text-xl font-semibold">有害垃圾</h4>
            <p className="text-gray-600 mt-2">电池、灯管、药品等含有毒有害物质的垃圾。</p>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} className="bg-white shadow-xl rounded-2xl p-6 text-center">
            <img src={otherIcon} alt="其他垃圾" className="w-20 mx-auto mb-4" />
            <h4 className="text-xl font-semibold">其他垃圾</h4>
            <p className="text-gray-600 mt-2">除以上几类以外的生活垃圾。</p>
          </motion.div>
        </div>
      </section>

      <section id="about" className="bg-green-50 py-20 text-center">
        <h3 className="text-3xl font-bold mb-6">关于我们</h3>
        <p className="max-w-2xl mx-auto text-gray-700 text-lg px-4">
          EcoEye 致力于通过人工智能和大数据技术，提升垃圾分类的效率与准确性，助力绿色环保。
        </p>
      </section>

      <footer className="bg-green-700 text-white text-center p-6">
        <p>© 2025 EcoEye 垃圾分类系统 | 绿色未来，从我做起</p>
      </footer>
    </div>
  );
}