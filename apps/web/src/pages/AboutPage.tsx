import React from 'react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16 pt-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-6">About TechQuest</h1>
          <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full mb-8"></div>
          <p className="text-slate-300 text-lg leading-relaxed">
            TechQuest was born out of a simple frustration: tech education is often dry, overwhelming, and disconnected from practice. 
            I created this platform to bridge the gap between theory and execution by turning complex technical concepts into 
            engaging, game-based experiences. Whether it's mastering complex system design or untangling the nuances of cybersecurity, 
            I believe that play is the most powerful catalyst for learning.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-12 shadow-xl">
          <h2 className="text-2xl font-bold mb-6 text-blue-400">About the Creator</h2>
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-4xl shadow-lg border-2 border-slate-700">
              ⚡
            </div>
            <div className="flex-1">
              <p className="text-slate-300 leading-relaxed">
                Hi, I'm Praneel—the developer behind TechQuest. My journey in tech started with a love for building systems, 
                and through TechQuest, I'm channeling that passion into creating tools that help others succeed. 
                This project is my way of contributing to the developer community by offering a unique approach to learning 
                that prioritizes hands-on experience and intrinsic motivation.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <h3 className="text-xl font-bold mb-4">Let's Connect</h3>
          <p className="text-slate-400 mb-6">Have questions or want to collaborate? I'm always open to discussing tech, education, and game design.</p>
          <a 
            href="https://github.com/works-praneel" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-block bg-slate-800 hover:bg-slate-700 px-6 py-3 rounded-lg font-medium transition-colors border border-slate-700"
          >
            Visit my GitHub
          </a>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;